const jwt = require('jsonwebtoken');
const logger = require('../config/logger');
const ApiError = require('../utils/ApiError');

/**
 * Middleware to verify JWT and attach user payload to request.
 * Expects Authorization header in the form `Bearer <token>`.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authorization header missing or malformed'));
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'supersecret12345');
    req.user = payload; // { id, role, ... }
    next();
  } catch (err) {
    logger.warn(`Invalid JWT: ${err.message}`);
    next(new ApiError(401, 'Invalid or expired token'));
  }
}

module.exports = authMiddleware;
