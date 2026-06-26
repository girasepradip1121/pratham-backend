const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const logger = require('../config/logger');

const authenticateStudent = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication token missing or invalid', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret12345');
    if (decoded.role === 'student') {
      req.studentId = decoded.id;
      next();
    } else {
      next(new AppError('Access forbidden: student role required', 403));
    }
  } catch (error) {
    logger.warn(`Student JWT validation failed: ${error.message}`);
    next(new AppError('Invalid or expired student token', 401));
  }
};

module.exports = authenticateStudent;
