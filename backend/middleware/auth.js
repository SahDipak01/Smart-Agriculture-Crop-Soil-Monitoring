const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');
const { USER_STATUS } = require('../config/constants');

const protect = async (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return errorResponse(res, 'Authentication token missing. Please sign in.', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'smart_agriculture_secure_jwt_secret_key_2026_super_safe');
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return errorResponse(res, 'The user belonging to this token no longer exists.', 401);
    }

    if (user.status === USER_STATUS.SUSPENDED || user.status === USER_STATUS.DEACTIVATED) {
      return errorResponse(res, `Your account has been ${user.status.toLowerCase()}. Please contact the administrator.`, 403);
    }

    req.user = user;
    next();
  } catch (err) {
    return errorResponse(res, 'Invalid or expired authentication token. Please sign in again.', 401);
  }
};

module.exports = { protect };
