const studentService = require('../services/studentService');
const logger = require('../config/logger');

class StudentController {
  async getProfile(req, res, next) {
    try {
      const student = await studentService.getProfile(req.studentId);
      res.json(student);
    } catch (err) {
      logger.error(`Error getting student profile: ${err.message}`);
      next(err);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const updated = await studentService.updateProfile(req.studentId, req.body);
      res.json(updated);
    } catch (err) {
      logger.error(`Error updating student profile: ${err.message}`);
      next(err);
    }
  }

  async toggleTask(req, res, next) {
    try {
      const tasks = await studentService.toggleTask(req.studentId, req.params.taskId);
      res.json(tasks);
    } catch (err) {
      logger.error(`Error toggling student task: ${err.message}`);
      next(err);
    }
  }

  async getMeetings(req, res, next) {
    try {
      const meetings = await studentService.getMeetings(req.studentId);
      res.json(meetings);
    } catch (err) {
      logger.error(`Error getting student meetings: ${err.message}`);
      next(err);
    }
  }

  async submitSupportTicket(req, res, next) {
    try {
      const { category, query } = req.body;
      const response = await studentService.submitSupportTicket(req.studentId, category, query);
      res.json(response);
    } catch (err) {
      logger.error(`Error submitting support ticket: ${err.message}`);
      next(err);
    }
  }

  async getNotifications(req, res, next) {
    try {
      const notifications = await studentService.getNotifications(req.studentId);
      res.json(notifications);
    } catch (err) {
      logger.error(`Error getting student notifications: ${err.message}`);
      next(err);
    }
  }

  async markNotificationAsRead(req, res, next) {
    try {
      const response = await studentService.markNotificationAsRead(req.studentId, req.params.id);
      res.json(response);
    } catch (err) {
      logger.error(`Error marking notification as read: ${err.message}`);
      next(err);
    }
  }
}

module.exports = new StudentController();
