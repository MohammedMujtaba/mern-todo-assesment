import ApiError from '../utils/ApiError.js';

const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => detail.message.replace(/"/g, ''));
      return next(new ApiError(400, [...new Set(messages)].join(', ')));
    }

    req[source] = value;
    next();
  };

export default validate;
