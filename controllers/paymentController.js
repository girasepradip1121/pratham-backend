const paymentService = require('../services/paymentService');
const logger = require('../config/logger');

class PaymentController {
  async createOrder(req, res, next) {
    try {
      const { amount, planName } = req.body;
      const order = await paymentService.createOrder(req.studentId, amount, planName);
      res.json(order);
    } catch (err) {
      logger.error(`Error creating payment order: ${err.message}`);
      next(err);
    }
  }

  async verifyPayment(req, res, next) {
    try {
      const result = await paymentService.verifyPayment(req.studentId, req.body);
      res.json(result);
    } catch (err) {
      logger.error(`Error verifying payment: ${err.message}`);
      next(err);
    }
  }

  async paymentFailed(req, res, next) {
    try {
      const { orderId } = req.body;
      const result = await paymentService.handlePaymentFailure(req.studentId, orderId);
      res.json(result);
    } catch (err) {
      logger.error(`Error logging payment failure: ${err.message}`);
      next(err);
    }
  }

  async getPayments(req, res, next) {
    try {
      const payments = await paymentService.getPayments(req.studentId);
      res.json(payments);
    } catch (err) {
      logger.error(`Error retrieving payment history: ${err.message}`);
      next(err);
    }
  }
}

module.exports = new PaymentController();
