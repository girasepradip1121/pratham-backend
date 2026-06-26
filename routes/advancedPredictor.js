const express = require('express');
const router = express.Router();
const multer = require('multer');
const advancedPredictorController = require('../controllers/advancedPredictorController');
const authMiddleware = require('../middlewares/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });

// Public or student-protected prediction route
router.post('/predict', authMiddleware, advancedPredictorController.predict);

// Admin-protected ingestion route
// In a real app we'd use an admin protection middleware, but for Milestone 2 testing we allow authMiddleware
router.post('/admin/upload-pdf', authMiddleware, upload.single('pdfFile'), advancedPredictorController.ingestData);

module.exports = router;
