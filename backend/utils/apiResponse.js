/**
 * Standardized API Response Utilities
 */

const successResponse = (res, data = null, message = 'Operation successful', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

const paginatedResponse = (res, items = [], pagination = {}, message = 'Data retrieved successfully') => {
  const total = pagination.total != null ? pagination.total : items.length;
  const page = parseInt(pagination.page, 10) || 1;
  const limit = parseInt(pagination.limit, 10) || (items.length || 1);
  const totalPages = pagination.totalPages || Math.ceil(total / limit);

  return res.status(200).json({
    success: true,
    message,
    data: items,
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages
    },
    timestamp: new Date().toISOString()
  });
};

const errorResponse = (res, message = 'Internal server error', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString()
  };
  if (errors) {
    response.errors = errors;
  }
  return res.status(statusCode).json(response);
};

module.exports = {
  successResponse,
  paginatedResponse,
  errorResponse
};
