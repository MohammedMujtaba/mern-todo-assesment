import Joi from 'joi';
import { CATEGORIES } from './task.model.js';

const objectId = Joi.string().hex().length(24).messages({
  'string.hex': 'Invalid id',
  'string.length': 'Invalid id',
});

const title = Joi.string().trim().max(200).messages({
  'string.empty': 'Title is required',
  'any.required': 'Title is required',
  'string.max': 'Title must be at most 200 characters',
});

const category = Joi.string()
  .valid(...CATEGORIES)
  .messages({ 'any.only': 'Category must be Personal or Professional' });

const dueDate = Joi.date().iso().allow(null).messages({
  'date.base': 'Due date must be a valid date',
  'date.format': 'Due date must be a valid date',
});

export const createTaskSchema = Joi.object({
  title: title.required(),
  category,
  dueDate,
});

export const updateTaskSchema = Joi.object({
  title,
  category,
  isCompleted: Joi.boolean(),
  dueDate,
})
  .min(1)
  .messages({ 'object.min': 'Nothing to update' });

export const taskIdSchema = Joi.object({
  id: objectId.required(),
});

export const reorderTasksSchema = Joi.object({
  ids: Joi.array().items(objectId).min(1).unique().required().messages({
    'array.min': 'ids must not be empty',
    'any.required': 'ids is required',
  }),
});

export const deleteCompletedQuerySchema = Joi.object({
  category,
});

export const getTasksQuerySchema = Joi.object({
  category: Joi.string().valid(...CATEGORIES),
  status: Joi.string().valid('all', 'pending', 'completed'),
  search: Joi.string().trim().allow('').max(100),
  sort: Joi.string().valid('custom', 'newest', 'oldest', 'dueDate', 'title'),
});
