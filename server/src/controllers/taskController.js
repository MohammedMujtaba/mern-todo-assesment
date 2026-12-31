const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const SORTS = {
  manual: { position: 1, createdAt: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1, createdAt: -1 },
  title: { title: 1 },
};

// only let these fields through from the request body
function pickTaskFields(body) {
  const data = {};
  ['title', 'category', 'completed', 'dueDate'].forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key];
  });
  if (data.dueDate === '') data.dueDate = null;
  return data;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findOwnTask(id, userId) {
  const task = await Task.findOne({ _id: id, user: userId });
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

// GET /api/tasks?category=Personal&status=pending&search=milk&sort=dueDate
exports.getTasks = asyncHandler(async (req, res) => {
  const { category, status, search, sort } = req.query;
  const filter = { user: req.user._id };

  if (category && category !== 'All') filter.category = category;
  if (status === 'completed') filter.completed = true;
  if (status === 'pending') filter.completed = false;
  if (search && search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  let tasks = await Task.find(filter).sort(SORTS[sort] || SORTS.manual);

  // mongo puts null dates first when sorting ascending, push them to the end
  if (sort === 'dueDate') {
    tasks = [...tasks.filter((t) => t.dueDate), ...tasks.filter((t) => !t.dueDate)];
  }

  res.json(tasks);
});

exports.getTask = asyncHandler(async (req, res) => {
  const task = await findOwnTask(req.params.id, req.user._id);
  res.json(task);
});

exports.createTask = asyncHandler(async (req, res) => {
  const data = pickTaskFields(req.body);

  // new tasks go on top of the list
  const first = await Task.findOne({ user: req.user._id }).sort({ position: 1 });
  data.position = first ? first.position - 1 : 0;

  const task = await Task.create({ ...data, user: req.user._id });
  res.status(201).json(task);
});

exports.updateTask = asyncHandler(async (req, res) => {
  const task = await findOwnTask(req.params.id, req.user._id);

  Object.assign(task, pickTaskFields(req.body));
  await task.save();

  res.json(task);
});

exports.toggleTask = asyncHandler(async (req, res) => {
  const task = await findOwnTask(req.params.id, req.user._id);

  task.completed = !task.completed;
  await task.save();

  res.json(task);
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await findOwnTask(req.params.id, req.user._id);
  await task.deleteOne();
  res.json({ message: 'Task deleted', id: task._id });
});

exports.clearCompleted = asyncHandler(async (req, res) => {
  const result = await Task.deleteMany({ user: req.user._id, completed: true });
  res.json({ message: 'Completed tasks cleared', deleted: result.deletedCount });
});

// body: { ids: [...] } in the new order
exports.reorderTasks = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, 'ids must be a non empty array');
  }

  const ops = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id, user: req.user._id },
      update: { position: index },
    },
  }));
  await Task.bulkWrite(ops);

  res.json({ message: 'Order saved' });
});

exports.getStats = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).select('category completed dueDate');

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const stats = {
    total: tasks.length,
    completed: 0,
    pending: 0,
    overdue: 0,
    personal: 0,
    professional: 0,
  };

  tasks.forEach((t) => {
    if (t.completed) stats.completed++;
    else stats.pending++;

    if (!t.completed && t.dueDate && t.dueDate < today) stats.overdue++;

    if (t.category === 'Personal') stats.personal++;
    else stats.professional++;
  });

  res.json(stats);
});
