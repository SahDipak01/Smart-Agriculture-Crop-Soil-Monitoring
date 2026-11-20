const { errorResponse } = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error(`[Error] ${req.method} ${req.url} - ${err.stack || err.message}`);

  // Mongoose Bad ObjectId
  if (err.name === 'CastError') {
    const message = `Resource not found with specified identifier: ${err.value}`;
    return errorResponse(res, message, 404);
  }

  // Mongoose Duplicate Key (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `A record with this ${field} already exists: '${err.keyValue[field]}'.`;
    return errorResponse(res, message, 409);
  }

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message
    }));
    return errorResponse(res, 'Database validation error', 400, errors);
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Invalid token authorization signature.', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 'Authentication token has expired. Please sign in again.', 401);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An unexpected server error occurred.';

  return errorResponse(res, message, statusCode);
};

module.exports = errorHandler;
