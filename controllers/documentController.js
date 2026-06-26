const documentService = require('../services/documentService');
const logger = require('../config/logger');

class DocumentController {
  async getDocuments(req, res, next) {
    try {
      const docs = await documentService.getDocumentsForStudent(req.studentId);
      res.json(docs);
    } catch (err) {
      logger.error(`Error retrieving student documents: ${err.message}`);
      next(err);
    }
  }

  async uploadDocument(req, res, next) {
    try {
      const doc = await documentService.uploadStudentDocument(req.studentId, req.file, req.body.title);
      res.json(doc);
    } catch (err) {
      logger.error(`Error uploading document: ${err.message}`);
      next(err);
    }
  }
}

module.exports = new DocumentController();
