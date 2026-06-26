const express = require('express');
const router = express.Router();

// Middlewares
const authenticateAdmin = require('../middlewares/authenticateAdmin');

// Controllers
const adminAuthController = require('../controllers/adminAuthController');
const adminController = require('../controllers/adminController');

// Models (needed for CMS CRUD helpers)
const College = require('../models/College');
const CollegeCutoff = require('../models/CollegeCutoff');
const DropdownMaster = require('../models/DropdownMaster');
const RankPredictorData = require('../models/RankPredictorData');
const Notification = require('../models/Notification');
const Document = require('../models/Document');
const CallSchedule = require('../models/CallSchedule');
const { Stat, FAQ, ProcessStep, RoadmapStep, PricingPlan, CreatorProfile } = require('../models/CMSModels');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// --- ADMIN AUTHENTICATION ---
router.post('/login', adminAuthController.login);

// --- STUDENTS MANAGEMENT ---
router.get('/students', authenticateAdmin, adminController.getStudents);
router.put('/students/:id', authenticateAdmin, adminController.updateStudent);
router.delete('/students/:id', authenticateAdmin, adminController.deleteStudent);

// --- STUDENT COUNSELLING UPDATE ---
router.put('/students/:id/counselling', authenticateAdmin, adminController.updateCounselling);

// --- BULK NOTIFICATIONS BROADCAST ---
router.post('/notifications/send', authenticateAdmin, adminController.sendNotifications);

// --- PAYMENTS LEDGER ---
router.get('/payments', authenticateAdmin, adminController.getPayments);
router.put('/payments/:id', authenticateAdmin, adminController.updatePayment);

// --- BULK CUTOFFS UPLOAD ---
router.post('/colleges/:id/cutoffs/bulk', authenticateAdmin, adminController.bulkCutoffs);

// --- ADMIN DOCUMENTS UPLOAD ---
router.post('/documents/upload', authenticateAdmin, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const { title, visibility, description, category } = req.body;
    const fileUrl = `/uploads/${req.file.filename}`;
    const fileType = path.extname(req.file.originalname).substring(1) || 'pdf';

    const doc = await Document.create({
      studentId: null, // Admin upload
      title: title || req.file.originalname,
      url: fileUrl,
      type: fileType,
      status: 'Verified',
      visibility: visibility || 'All',
      description: description || '',
      category: category || 'General'
    });
    res.json(doc);
  } catch (error) {
    next(error);
  }
});

// --- GENERAL CMS CRUD ROUTE GENERATOR ---
const generateCRUDRoutes = (modelPath, model) => {
  router.get(modelPath, authenticateAdmin, async (req, res, next) => {
    try {
      const results = await model.findAll();
      res.json(results);
    } catch (error) {
      next(error);
    }
  });

  router.post(modelPath, authenticateAdmin, async (req, res, next) => {
    try {
      const created = await model.create(req.body);
      res.json(created);
    } catch (error) {
      next(error);
    }
  });

  router.put(`${modelPath}/:id`, authenticateAdmin, async (req, res, next) => {
    try {
      const item = await model.findByPk(req.params.id);
      if (!item) return res.status(404).json({ message: 'Resource not found' });
      await item.update(req.body);
      res.json(item);
    } catch (error) {
      next(error);
    }
  });

  router.delete(`${modelPath}/:id`, authenticateAdmin, async (req, res, next) => {
    try {
      const destroyedCount = await model.destroy({ where: { id: req.params.id } });
      if (destroyedCount === 0) return res.status(404).json({ message: 'Resource not found' });
      res.json({ message: 'Deleted successfully' });
    } catch (error) {
      next(error);
    }
  });
};

// Generate dynamic routes for all tables
generateCRUDRoutes('/colleges', College);
generateCRUDRoutes('/college-cutoffs', CollegeCutoff);
generateCRUDRoutes('/dropdowns', DropdownMaster);
generateCRUDRoutes('/rank-predictor-data', RankPredictorData);
generateCRUDRoutes('/notifications', Notification);
generateCRUDRoutes('/documents', Document);
generateCRUDRoutes('/call-schedules', CallSchedule);
generateCRUDRoutes('/stats', Stat);
generateCRUDRoutes('/faqs', FAQ);
generateCRUDRoutes('/process-steps', ProcessStep);
generateCRUDRoutes('/roadmap-steps', RoadmapStep);
generateCRUDRoutes('/pricing-plans', PricingPlan);
generateCRUDRoutes('/creator-profiles', CreatorProfile);

module.exports = router;
