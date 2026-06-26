const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const College = sequelize.define('College', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  collegeName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  collegeCode: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  stream: {
    type: DataTypes.STRING,
    allowNull: false, // e.g. 'PCM', 'PCB', 'Both'
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  fees: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  autonomousStatus: {
    type: DataTypes.STRING,
    defaultValue: 'Non-Autonomous', // 'Autonomous' or 'Non-Autonomous'
  },
  naacGrade: {
    type: DataTypes.STRING,
    allowNull: true, // e.g. 'A++', 'A+', 'A', 'B'
  },
  placement: {
    type: DataTypes.FLOAT, // average package in LPA
    allowNull: true,
  },
  seatIntake: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'ENABLED',
    validate: { isIn: [['ENABLED', 'DISABLED']] }
  }
}, {
  timestamps: true,
});

module.exports = College;