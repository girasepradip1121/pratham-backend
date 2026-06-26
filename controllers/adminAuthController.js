const adminAuthService = require('../services/adminAuthService');
const logger = require('../config/logger');

class AdminAuthController {
  async login(req, res, next) {
    try {
      const { username, password } = req.body; // username matches email
      const token = await adminAuthService.login(username, password);
      res.json({ token });
    } catch (err) {
      logger.error('Admin login controller error', err);
      next(err);
    }
  }
}

module.exports = new AdminAuthController();
