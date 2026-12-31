const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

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

async function getTaskById(id, userId) {
  const task = await Task.findOne({ _id: id, user: userId });
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

async function getTasks(userId, { category, status, search, sort } = {}) {
  const filter = { user: userId };

  if (category && category !== 'All') filter.category = category;
  if (status === 'completed') filter.completed = true;
  if (status === 'pending') filter.completed = false;
  if (search && search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  const tasks = await Task.find(filter).sort(SORTS[sort] || SORTS.manual);

  // mongo puts null dates first when sorting ascending, push them to the end
  if (sort === 'dueDate') {
    return [...tasks.filter((t) => t.dueDate), ...tasks.filter((t) => !t.dueDate)];
  }

  return tasks;
}

async function createTask(userId, body) {
  const data = pickTaskFields(body);

  // new tasks go on top of the list
  const first = await Task.findOne({ user: userId }).sort({ position: 1 });
  data.position = first ? first.position - 1 : 0;

  return Task.create({ ...data, user: userId });
}

async function updateTask(id, userId, body) {
  const task = await getTaskById(id, userId);
  Object.assign(task, pickTaskFields(body));
  return task.save();
}

async function toggleTask(id, userId) {
  const task = await getTaskById(id, userId);
  task.completed = !task.completed;
  return task.save();
}

async function deleteTask(id, userId) {
  const task = await getTaskById(id, userId);
  await task.deleteOne();
  return task;
}

async function clearCompleted(userId) {
  const result = await Task.deleteMany({ user: userId, completed: true });
  return result.deletedCount;
}

async function reorderTasks(userId, ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new ApiError(400, 'ids must be a non empty array');
  }

  const ops = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id, user: userId },
      update: { position: index },
    },
  }));
  await Task.bulkWrite(ops);
}

async function getStats(userId) {
  const tasks = await Task.find({ user: userId }).select('category completed dueDate');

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

  return stats;
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleTask,
  deleteTask,
  clearCompleted,
  reorderTasks,
  getStats,
};
