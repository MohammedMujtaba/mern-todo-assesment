const Joi = require('joi');

const email = Joi.string().trim().lowercase().email().messages({
  'string.email': 'Please enter a valid email',
  'string.empty': 'Email is required',
  'any.required': 'Email is required',
});

const register = Joi.object({
  name: Joi.string().trim().max(50).required().messages({
    'string.empty': 'Name is required',
    'any.required': 'Name is required',
  }),
  email: email.required(),
  password: Joi.string().min(6).max(100).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

const login = Joi.object({
  email: email.required(),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

module.exports = { register, login };
