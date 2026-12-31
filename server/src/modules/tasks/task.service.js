import Task from './task.model.js';
import ApiError from '../../utils/ApiError.js';

const SORT_OPTIONS = {
  custom: { order: 1, createdAt: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  dueDate: { dueDate: 1, createdAt: -1 },
  title: { title: 1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getAllTasks = async (userId, { category, status, search, sort = 'custom' }) => {
  const filter = { user: userId };

  if (category) filter.category = category;
  if (status === 'completed') filter.isCompleted = true;
  if (status === 'pending') filter.isCompleted = false;
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

  const tasks = await Task.find(filter).sort(SORT_OPTIONS[sort]);

  if (sort !== 'dueDate') return tasks;

  const withDueDate = tasks.filter((task) => task.dueDate);
  const withoutDueDate = tasks.filter((task) => !task.dueDate);
  return [...withDueDate, ...withoutDueDate];
};

export const getTaskById = async (id, userId) => {
  const task = await Task.findOne({ _id: id, user: userId });
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
};

export const createTask = async (userId, data) => {
  const firstTask = await Task.findOne({ user: userId }).sort({ order: 1 });
  const order = firstTask ? firstTask.order - 1 : 0;

  return Task.create({ ...data, order, user: userId });
};

export const updateTask = async (id, userId, data) => {
  const task = await getTaskById(id, userId);
  Object.assign(task, data);
  return task.save();
};

export const toggleTaskStatus = async (id, userId) => {
  const task = await getTaskById(id, userId);
  task.isCompleted = !task.isCompleted;
  return task.save();
};

export const deleteTask = async (id, userId) => {
  const task = await getTaskById(id, userId);
  await task.deleteOne();
  return task;
};

export const deleteCompletedTasks = async (userId, { category } = {}) => {
  const filter = { user: userId, isCompleted: true };
  if (category) filter.category = category;

  const { deletedCount } = await Task.deleteMany(filter);
  return deletedCount;
};

export const reorderTasks = async (userId, ids) => {
  const operations = ids.map((id, index) => ({
    updateOne: {
      filter: { _id: id, user: userId },
      update: { order: index },
    },
  }));

  await Task.bulkWrite(operations);
};

export const getTaskStats = async (userId) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [total, completed, overdue, personal] = await Promise.all([
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, isCompleted: true }),
    Task.countDocuments({ user: userId, isCompleted: false, dueDate: { $lt: today } }),
    Task.countDocuments({ user: userId, category: 'Personal' }),
  ]);

  return {
    total,
    completed,
    pending: total - completed,
    overdue,
    personal,
    professional: total - personal,
  };
};
