import catchAsync from '../../utils/catchAsync.js';
import * as taskService from './task.service.js';

export const getAllTasks = catchAsync(async (req, res) => {
  const tasks = await taskService.getAllTasks(req.user.id, req.query);
  res.json(tasks);
});

export const getTaskById = catchAsync(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user.id);
  res.json(task);
});

export const createTask = catchAsync(async (req, res) => {
  const task = await taskService.createTask(req.user.id, req.body);
  res.status(201).json(task);
});

export const updateTask = catchAsync(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user.id, req.body);
  res.json(task);
});

export const toggleTaskStatus = catchAsync(async (req, res) => {
  const task = await taskService.toggleTaskStatus(req.params.id, req.user.id);
  res.json(task);
});

export const deleteTask = catchAsync(async (req, res) => {
  const task = await taskService.deleteTask(req.params.id, req.user.id);
  res.json({ message: 'Task deleted', id: task.id });
});

export const deleteCompletedTasks = catchAsync(async (req, res) => {
  const deletedCount = await taskService.deleteCompletedTasks(req.user.id, req.query);
  res.json({ message: 'Completed tasks deleted', deletedCount });
});

export const reorderTasks = catchAsync(async (req, res) => {
  await taskService.reorderTasks(req.user.id, req.body.ids);
  res.json({ message: 'Tasks reordered' });
});

export const getTaskStats = catchAsync(async (req, res) => {
  const stats = await taskService.getTaskStats(req.user.id);
  res.json(stats);
});
