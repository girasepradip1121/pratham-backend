const path = require('path');
const documentRepo = require('../repositories/documentRepo');
const studentRepo = require('../repositories/studentRepo');
const AppError = require('../utils/appError');
const logger = require('../config/logger');

class DocumentService {
  async getDocumentsForStudent(studentId) {
    const student = await studentRepo.findById(studentId);
    if (!student) {
      throw new AppError('Student profile not found', 404);
    }

    const plan = student.plan || 'FREE';
    const upperPlan = plan.toUpperCase();

    // Premium plan gatekeeping and visibility resolution
    const allowedVisibilities = ['All'];
    if (upperPlan === 'SILVER') {
      allowedVisibilities.push('Silver');
    } else if (upperPlan !== 'FREE' || student.studentStatus === 'Paid' || student.paymentStatus === 'Paid') {
      allowedVisibilities.push('Silver', 'Platinum');
    }

    logger.debug(`Fetching documents for student ${studentId} with plan ${plan}`);
    return documentRepo.findAllByStudentOrVisibility(studentId, allowedVisibilities);
  }

  async uploadStudentDocument(studentId, file, customTitle) {
    if (!file) {
      throw new AppError('No file uploaded', 400);
    }

    const fileExtension = path.extname(file.originalname).substring(1);

    const doc = await documentRepo.create({
      studentId,
      title: customTitle || file.originalname,
      url: `/uploads/${file.filename}`,
      type: fileExtension,
      status: 'Pending',
      visibility: 'All',
      category: 'Student Document'
    });

    logger.info(`Student ID: ${studentId} uploaded document: ${doc.title}`);
    return doc;
  }
}

module.exports = new DocumentService();
