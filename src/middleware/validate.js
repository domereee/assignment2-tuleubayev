const HttpError = require('../utils/httpError');

function isJsonObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Reusable for any resource: the rules come from the model as a function that returns a list of errors.
function validate(getErrors, options) {
  return (req, res, next) => {
    if (!isJsonObject(req.body)) {
      throw new HttpError(400, 'Request body must be a JSON object');
    }

    const errors = getErrors(req.body, options);
    if (errors.length > 0) {
      throw new HttpError(400, 'Validation failed', errors);
    }

    next();
  };
}

module.exports = validate;
