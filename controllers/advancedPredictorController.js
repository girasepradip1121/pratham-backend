const advancedPredictorService = require('../services/advancedPredictorService');
const logger = require('../config/logger');

class AdvancedPredictorController {
  async predict(req, res, next) {
    try {
      // Validate input parameters
      const { score, admissionType } = req.body;
      if (!score || !admissionType) {
        return res.status(400).json({ success: false, message: 'Score and Admission Type are required.' });
      }

      // Delegate to service
      const result = await advancedPredictorService.predictColleges({
        ...req.body,
        page: req.query.page || 1,
        limit: req.query.limit || 20
      });

      res.status(200).json({ success: true, data: result });
    } catch (err) {
      logger.error(`Error in Advanced Predictor: ${err.message}`);
      next(err);
    }
  }

  // Admin endpoint: Seed/Ingest Data via PDF Upload
  async ingestData(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No PDF file uploaded.' });
      }

      const academicYear = parseInt(req.body.academicYear, 10);
      const capRound = parseInt(req.body.capRound, 10);

      if (!academicYear || !capRound) {
        return res.status(400).json({ success: false, message: 'Academic Year and CAP Round are required.' });
      }

      const ocrService = require('../services/ocrService');
      const result = await ocrService.processPdf(req.file.buffer, academicYear, capRound);

      res.status(200).json({ 
        success: true, 
        message: 'PDF OCR Processing and Database Ingestion complete.',
        data: result
      });
    } catch(err) {
      logger.error(`Error in PDF Ingestion: ${err.message}`);
      next(err);
    }
  }
}

module.exports = new AdvancedPredictorController();
