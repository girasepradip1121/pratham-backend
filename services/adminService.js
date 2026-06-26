const Student = require('../models/Student');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const CollegeCutoff = require('../models/CollegeCutoff');
const AppError = require('../utils/appError');
const logger = require('../config/logger');
const { sequelize } = require('../config/db');

class AdminService {
  async getStudents() {
    return Student.findAll({ order: [['createdAt', 'DESC']] });
  }

  async updateStudent(id, updateData) {
    const student = await Student.findByPk(id);
    if (!student) {
      throw new AppError('Student not found', 404);
    }
    await student.update(updateData);
    logger.info(`Admin updated student ID: ${id}`);
    return Student.findByPk(id);
  }

  async deleteStudent(id) {
    const deletedCount = await Student.destroy({ where: { id } });
    if (deletedCount === 0) {
      throw new AppError('Student not found or already deleted', 404);
    }
    logger.info(`Admin deleted student ID: ${id}`);
    return { message: 'Deleted successfully' };
  }

  async updateCounselling(id, counsellingData) {
    const student = await Student.findByPk(id);
    if (!student) {
      throw new AppError('Student not found', 404);
    }

    const { 
      assignedCounsellor, 
      counsellingNotes, 
      roadmapSteps, 
      tasks, 
      assignedPDFs, 
      counsellingStatus 
    } = counsellingData;

    await student.update({
      assignedCounsellor,
      counsellingNotes,
      roadmapSteps,
      tasks,
      assignedPDFs,
      counsellingStatus
    });

    logger.info(`Admin updated counselling details for student ID: ${id}`);
    return { message: 'Counselling details updated successfully', student };
  }

  async sendNotifications(notificationData) {
    const { studentId, title, message, planTarget } = notificationData;
    if (!title || !message) {
      throw new AppError('Title and message are required', 400);
    }

    if (studentId === 'all') {
      const whereClause = {};
      if (planTarget && planTarget !== 'All') {
        whereClause.plan = planTarget;
      }

      const students = await Student.findAll({ where: whereClause });
      const notifications = students.map(s => ({
        studentId: s.id,
        title,
        message,
        isRead: false
      }));

      await Notification.bulkCreate(notifications);
      logger.info(`Admin broadcasted notification "${title}" to ${students.length} students.`);
      return { message: `Notification broadcasted to ${students.length} students.` };
    } else {
      const newNotification = await Notification.create({
        studentId: Number(studentId),
        title,
        message,
        isRead: false
      });
      logger.info(`Admin sent notification to student ID: ${studentId}`);
      return newNotification;
    }
  }

  async getPayments() {
    return Payment.findAll({
      order: [['createdAt', 'DESC']],
      include: [{ model: Student, as: 'student', attributes: ['name', 'email'] }]
    });
  }

  async updatePayment(id, status) {
    const payment = await Payment.findByPk(id);
    if (!payment) {
      throw new AppError('Payment record not found', 404);
    }

    const t = await sequelize.transaction();
    try {
      await payment.update({ status }, { transaction: t });

      // Sync student plan if payment marked Paid
      if (status === 'Paid') {
        await Student.update(
          { paymentStatus: 'Paid', plan: payment.planName.toUpperCase() },
          { where: { id: payment.studentId }, transaction: t }
        );
        logger.info(`Sync: Upgraded student ID: ${payment.studentId} plan to ${payment.planName}`);
      }

      await t.commit();
      logger.info(`Admin updated payment ID: ${id} status to ${status}`);
      return payment;
    } catch (err) {
      await t.rollback();
      logger.error(`Failed to update payment transaction: ${err.message}`);
      throw err;
    }
  }

  async bulkImportCutoffs(collegeId, cutoffs) {
    if (!Array.isArray(cutoffs)) {
      throw new AppError('Request body must be an array of cutoffs', 400);
    }

    const formatted = cutoffs.map(c => ({
      collegeId: collegeId,
      branch: c.branch,
      category: c.category,
      examType: c.examType || 'MHT-CET',
      gender: c.gender || 'Co-Ed',
      cutoffPercentile: parseFloat(c.cutoffPercentile),
      cutoffRank: Number(c.cutoffRank),
      capRound: c.capRound || 'CAP Round 1'
    }));

    const t = await sequelize.transaction();
    try {
      await CollegeCutoff.destroy({ where: { collegeId }, transaction: t });
      await CollegeCutoff.bulkCreate(formatted, { transaction: t });
      await t.commit();
      logger.info(`Admin imported ${formatted.length} cutoffs for college ID: ${collegeId}`);
      return { message: `Successfully imported ${formatted.length} cutoff rows.` };
    } catch (err) {
      await t.rollback();
      logger.error(`Failed bulk cutoff import transaction: ${err.message}`);
      throw err;
    }
  }
}

module.exports = new AdminService();
