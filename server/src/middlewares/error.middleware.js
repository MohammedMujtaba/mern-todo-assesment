import mongoose from 'mongoose';

export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = 'Invalid id';
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Email is already registered';
  }

  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({ message });
};
