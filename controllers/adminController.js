const adminService = require('../services/adminService');
const logger = require('../config/logger');

class AdminController {
  async getStudents(req, res, next) {
    try {
      const students = await adminService.getStudents();
      res.json(students);
    } catch (err) {
      logger.error(`Error in admin.getStudents: ${err.message}`);
      next(err);
    }
  }

  async updateStudent(req, res, next) {
    try {
      const student = await adminService.updateStudent(req.params.id, req.body);
      res.json(student);
    } catch (err) {
      logger.error(`Error in admin.updateStudent: ${err.message}`);
      next(err);
    }
  }

  async deleteStudent(req, res, next) {
    try {
      const response = await adminService.deleteStudent(req.params.id);
      res.json(response);
    } catch (err) {
      logger.error(`Error in admin.deleteStudent: ${err.message}`);
      next(err);
    }
  }

  async updateCounselling(req, res, next) {
    try {
      const response = await adminService.updateCounselling(req.params.id, req.body);
      res.json(response);
    } catch (err) {
      logger.error(`Error in admin.updateCounselling: ${err.message}`);
      next(err);
    }
  }

  async sendNotifications(req, res, next) {
    try {
      const response = await adminService.sendNotifications(req.body);
      res.json(response);
    } catch (err) {
      logger.error(`Error in admin.sendNotifications: ${err.message}`);
      next(err);
    }
  }

  async getPayments(req, res, next) {
    try {
      const payments = await adminService.getPayments();
      res.json(payments);
    } catch (err) {
      logger.error(`Error in admin.getPayments: ${err.message}`);
      next(err);
    }
  }

  async updatePayment(req, res, next) {
    try {
      const { status } = req.body;
      const payment = await adminService.updatePayment(req.params.id, status);
      res.json(payment);
    } catch (err) {
      logger.error(`Error in admin.updatePayment: ${err.message}`);
      next(err);
    }
  }

  async bulkCutoffs(req, res, next) {
    try {
      const collegeId = Number(req.params.id);
      const response = await adminService.bulkImportCutoffs(collegeId, req.body);
      res.json(response);
    } catch (err) {
      logger.error(`Error in admin.bulkCutoffs: ${err.message}`);
      next(err);
    }
  }
}

module.exports = new AdminController();
