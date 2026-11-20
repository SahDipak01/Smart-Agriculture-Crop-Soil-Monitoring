const { errorResponse } = require('../utils/apiResponse');

/**
 * Restricts access to specified user roles
 * Usage: authorize('ADMIN'), authorize('ADMIN', 'AGRICULTURAL_OFFICER')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'User not authenticated', 401);
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `Access denied. Role '${req.user.role}' is not authorized to access this resource.`,
        403
      );
    }

    next();
  };
};

module.exports = { authorize };
