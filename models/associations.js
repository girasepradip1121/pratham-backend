const Student = require('./Student');
const Notification = require('./Notification');
const Document = require('./Document');
const CallSchedule = require('./CallSchedule');
const Payment = require('./Payment');
const College = require('./College');
const CollegeCutoff = require('./CollegeCutoff');

// Student <-> Notification
Student.hasMany(Notification, { foreignKey: 'studentId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Student <-> Document
Student.hasMany(Document, { foreignKey: 'studentId', as: 'documents', onDelete: 'CASCADE' });
Document.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Student <-> CallSchedule
Student.hasMany(CallSchedule, { foreignKey: 'studentId', as: 'callSchedules', onDelete: 'CASCADE' });
CallSchedule.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Student <-> Payment
Student.hasMany(Payment, { foreignKey: 'studentId', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// College <-> CollegeCutoff
College.hasMany(CollegeCutoff, { foreignKey: 'collegeId', as: 'cutoffs', onDelete: 'CASCADE' });
CollegeCutoff.belongsTo(College, { foreignKey: 'collegeId', as: 'college' });

// Load Advanced Predictor Models (Isolated)
require('./advanced_predictor');
