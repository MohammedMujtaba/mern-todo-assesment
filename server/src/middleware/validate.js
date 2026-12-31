const ApiError = require('../utils/ApiError');

// usage: validate(schema) for body, or validate(schema, 'query') / validate(schema, 'params')
const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false, // show all errors, not just the first one
    stripUnknown: true, // drop fields we don't expect (e.g. someone sending "user")
  });

  if (error) {
    const messages = error.details.map((d) => d.message.replace(/"/g, ''));
    const message = [...new Set(messages)].join(', ');
    return next(new ApiError(400, message));
  }

  req[source] = value;
  next();
};

module.exports = validate;
