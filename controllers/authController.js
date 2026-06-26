const authService = require('../services/authService');
const logger = require('../config/logger');

class AuthController {
  async googleLogin(req, res, next) {
    try {
      const { token, profile } = req.body;
      const result = await authService.googleLogin(token, profile);
      res.json(result);
    } catch (err) {
      logger.error('Student Google authentication error', err);
      next(err);
    }
  }
}

module.exports = new AuthController();
