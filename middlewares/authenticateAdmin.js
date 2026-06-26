const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const logger = require('../config/logger');

const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Admin authentication token missing or invalid', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET || 'admin_supersecret12345');
    if (decoded.role === 'admin') {
      req.adminId = decoded.id;
      req.adminEmail = decoded.email;
      next();
    } else {
      next(new AppError('Access forbidden: admin role required', 403));
    }
  } catch (error) {
    logger.warn(`Admin JWT validation failed: ${error.message}`);
    next(new AppError('Invalid or expired admin token', 401));
  }
};

module.exports = authenticateAdmin;
