const Joi = require('joi');

const CATEGORIES = ['Personal', 'Professional'];
const objectId = Joi.string().hex().length(24).messages({
  'string.hex': 'Invalid id',
  'string.length': 'Invalid id',
});

const title = Joi.string().trim().max(200).messages({
  'string.empty': 'Task title is required',
  'string.max': 'Title can be max 200 characters',
});
const category = Joi.string()
  .valid(...CATEGORIES)
  .messages({ 'any.only': 'Category must be Personal or Professional' });
// empty string means "remove the due date"
const dueDate = Joi.date().iso().allow(null, '').messages({
  'date.base': 'Due date must be a valid date',
  'date.format': 'Due date must be a valid date',
});

const createTask = Joi.object({
  title: title.required().messages({ 'any.required': 'Task title is required' }),
  category,
  dueDate,
});

const updateTask = Joi.object({
  title,
  category,
  completed: Joi.boolean(),
  dueDate,
})
  .min(1)
  .messages({ 'object.min': 'Nothing to update' });

const taskId = Joi.object({
  id: objectId.required(),
});

const reorder = Joi.object({
  ids: Joi.array().items(objectId).min(1).unique().required().messages({
    'array.min': 'ids must be a non empty array',
    'any.required': 'ids is required',
  }),
});

const listQuery = Joi.object({
  category: Joi.string().valid('All', ...CATEGORIES),
  status: Joi.string().valid('all', 'pending', 'completed'),
  search: Joi.string().trim().allow('').max(100),
  sort: Joi.string().valid('manual', 'newest', 'oldest', 'dueDate', 'title'),
});

module.exports = { createTask, updateTask, taskId, reorder, listQuery };
