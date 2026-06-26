const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Middlewares
const authenticateStudent = require('../middlewares/authenticateStudent');

// Controllers
const authController = require('../controllers/authController');
const studentController = require('../controllers/studentController');
const paymentController = require('../controllers/paymentController');
const documentController = require('../controllers/documentController');

// Multer configuration for student CAP document uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fs = require('fs');
    const dest = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    cb(null, dest);
  },
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// Google Authentication Route (only student login route remaining)
router.post('/google-login', authController.googleLogin);

// Profile Management Routes
router.get('/me', authenticateStudent, studentController.getProfile);
router.put('/me', authenticateStudent, studentController.updateProfile);

// Payment Integration Routes
router.post('/create-order', authenticateStudent, paymentController.createOrder);
router.post('/verify-payment', authenticateStudent, paymentController.verifyPayment);
router.post('/payment-failed', authenticateStudent, paymentController.paymentFailed);
router.get('/payments', authenticateStudent, paymentController.getPayments);

// Counselling & Task Progress Routes
router.patch('/tasks/:taskId', authenticateStudent, studentController.toggleTask);
router.get('/meetings', authenticateStudent, studentController.getMeetings);
router.post('/support', authenticateStudent, studentController.submitSupportTicket);

// Notification Routes
router.get('/notifications', authenticateStudent, studentController.getNotifications);
router.patch('/notifications/:id/read', authenticateStudent, studentController.markNotificationAsRead);

// Document Gating & Upload Routes
router.get('/documents', authenticateStudent, documentController.getDocuments);
router.post('/documents', authenticateStudent, upload.single('file'), documentController.uploadDocument);

module.exports = router;
