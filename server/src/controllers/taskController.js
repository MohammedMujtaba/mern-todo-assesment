const taskService = require('../services/taskService');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/tasks?category=Personal&status=pending&search=milk&sort=dueDate
exports.getTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.getTasks(req.user._id, req.query);
  res.json(tasks);
});

exports.getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user._id);
  res.json(task);
});

exports.createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.body);
  res.status(201).json(task);
});

exports.updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user._id, req.body);
  res.json(task);
});

exports.toggleTask = asyncHandler(async (req, res) => {
  const task = await taskService.toggleTask(req.params.id, req.user._id);
  res.json(task);
});

exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await taskService.deleteTask(req.params.id, req.user._id);
  res.json({ message: 'Task deleted', id: task._id });
});

exports.clearCompleted = asyncHandler(async (req, res) => {
  const deleted = await taskService.clearCompleted(req.user._id);
  res.json({ message: 'Completed tasks cleared', deleted });
});

// body: { ids: [...] } in the new order
exports.reorderTasks = asyncHandler(async (req, res) => {
  await taskService.reorderTasks(req.user._id, req.body.ids);
  res.json({ message: 'Order saved' });
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await taskService.getStats(req.user._id);
  res.json(stats);
});
