const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  plan: {
    type: DataTypes.STRING,
    allowNull: true
  },
  profileCompleted: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  googleId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  resetOTP: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  resetOTPExpires: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  city: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  stream: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  // ── Admission Type ────────────────────────────────────────────────────────
  // ── Admission Type ──────────────────────────────────────────────────────
  // 'CET'     = 12th Pass → First Year Engineering via MHT-CET
  // 'Diploma' = Lateral Entry → Direct Second Year (DSY)
  admissionType: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'CET',
  },
  // ── CET Track (twelfthPercent + cetScore) ────────────────────────────────
  twelfthPercent: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  cetScore: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  // ── Diploma Track (diplomaPercentage) ────────────────────────────────────
  diplomaPercentage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  preferredBranch: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  preferredLocation: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  feeBudget: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  mainProblem: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  contactTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  paymentStatus: {
    type: DataTypes.STRING,
    defaultValue: 'Pending',
    validate: { isIn: [['Pending', 'Paid', 'Failed', 'Refunded']] },
  },
  counsellingStatus: {
    type: DataTypes.STRING,
    defaultValue: 'Pending',
    validate: { isIn: [['Pending', 'InProgress', 'Completed']] },
  },
  assignedColleges: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  counsellingNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  assignedCounsellor: {
    type: DataTypes.STRING,
    defaultValue: 'Pradip Girase',
  },
  roadmapSteps: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('roadmapSteps');
      return value ? JSON.parse(value) : [];
    },
    set(value) {
      this.setDataValue('roadmapSteps', JSON.stringify(value || []));
    }
  },
  tasks: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('tasks');
      return value ? JSON.parse(value) : [];
    },
    set(value) {
      this.setDataValue('tasks', JSON.stringify(value || []));
    }
  },
  assignedPDFs: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('assignedPDFs');
      return value ? JSON.parse(value) : [];
    },
    set(value) {
      this.setDataValue('assignedPDFs', JSON.stringify(value || []));
    }
  },
  whatsappGroupLink: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  timestamps: true,
});

module.exports = Student;
