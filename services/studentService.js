const studentRepo = require('../repositories/studentRepo');
const callScheduleRepo = require('../repositories/callScheduleRepo');
const notificationRepo = require('../repositories/notificationRepo');
const AppError = require('../utils/appError');
const logger = require('../config/logger');

class StudentService {
  async getProfile(studentId) {
    const student = await studentRepo.findById(studentId);
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }
    return student;
  }

  async updateProfile(studentId, updateData) {
    const student = await studentRepo.findById(studentId);
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }

    const fieldsToUpdate = [
      'name', 'phone', 'city', 'category', 'stream',
      'admissionType',           // NEW: CET | Diploma
      'twelfthPercent', 'cetScore',  // CET track
      'diplomaPercentage',        // Diploma track
      'preferredBranch',
      'preferredLocation', 'feeBudget', 'mainProblem',
      'contactTime', 'message'
    ];

    const cleanUpdate = {};
    for (const key of fieldsToUpdate) {
      if (updateData[key] !== undefined) {
        cleanUpdate[key] = updateData[key];
      }
    }

    // ── Admission-type field isolation ────────────────────────────────────────
    // When switching types, null out irrelevant score fields so old data
    // doesn't pollute College Predictor or counselling reports.
    const effectiveType = cleanUpdate.admissionType || student.admissionType || 'CET';
    if (effectiveType === 'Diploma') {
      cleanUpdate.twelfthPercent = null;
      cleanUpdate.cetScore = null;
    } else {
      // CET track
      cleanUpdate.diplomaPercentage = null;
    }

    // Auto mark profile completion task (id: 1)
    const currentTasks = student.tasks || [];
    const profileTask = currentTasks.find(t => t.id === 1);
    if (profileTask && !profileTask.completed) {
      profileTask.completed = true;
      cleanUpdate.tasks = currentTasks;
    }

    const updated = await studentRepo.update(studentId, cleanUpdate);
    logger.info(`Profile updated for student ID: ${studentId} (admissionType: ${effectiveType})`);
    return updated;
  }


  async toggleTask(studentId, taskId) {
    const student = await studentRepo.findById(studentId);
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }

    const id = Number(taskId);
    const tasks = student.tasks || [];
    const task = tasks.find(t => t.id === id);
    if (!task) {
      throw new AppError('Task not found', 404);
    }

    task.completed = !task.completed;
    await studentRepo.update(studentId, { tasks });
    logger.info(`Task status toggled for student ID: ${studentId}, Task ID: ${id}`);
    return tasks;
  }

  async getMeetings(studentId) {
    return callScheduleRepo.findAllByStudent(studentId);
  }

  async submitSupportTicket(studentId, category, query) {
    if (!category || !query) {
      throw new AppError('Category and query are required', 400);
    }

    const student = await studentRepo.findById(studentId);
    if (!student) {
      throw new AppError('Student not found', 404);
    }

    // Create a notification record for the ticket submission
    const notification = await notificationRepo.create({
      studentId,
      title: 'Support Ticket Raised 📩',
      message: `Your ticket for category "${category}" has been sent to our desk. Query: ${query}`
    });

    logger.info(`Support ticket raised by student ID: ${studentId}, Category: ${category}`);
    return { message: 'Support ticket submitted. Our counsellor will get back to you shortly!' };
  }

  async getNotifications(studentId) {
    return notificationRepo.findAllByStudent(studentId);
  }

  async markNotificationAsRead(studentId, notificationId) {
    await notificationRepo.markAsRead(notificationId, studentId);
    logger.info(`Notification ID: ${notificationId} marked read for student: ${studentId}`);
    return { success: true };
  }
}

module.exports = new StudentService();
