const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const adminRepo = require('../repositories/adminRepo');
const AppError = require('../utils/appError');
const logger = require('../config/logger');

class AdminAuthService {
  async login(email, password) {
    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const admin = await adminRepo.findByEmail(email);
    if (!admin) {
      logger.warn(`Failed admin login attempt: non-existent email ${email}`);
      throw new AppError('Invalid email or password', 401);
    }

    // Verify plain text password
    const isMatch = (password === admin.passwordHash);
    if (!isMatch) {
      logger.warn(`Failed admin login attempt: incorrect password for email ${email}`);
      throw new AppError('Invalid email or password', 401);
    }

    // Sign a distinct admin JWT token
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'admin' },
      process.env.ADMIN_JWT_SECRET || 'admin_supersecret12345',
      { expiresIn: '7d' }
    );

    logger.info(`Admin logged in successfully: ${email}`);
    return token;
  }
}

module.exports = new AdminAuthService();
