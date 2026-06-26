const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const CallSchedule = sequelize.define('CallSchedule', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  studentId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, defaultValue: '1-on-1 Counselling Call' },
  description: { type: DataTypes.TEXT, allowNull: true },
  scheduledAt: { type: DataTypes.DATE, allowNull: false },
  scheduledTime: { type: DataTypes.STRING, allowNull: true }, // e.g. '14:30'
  meetLink: { type: DataTypes.STRING, allowNull: true },
  planVisibility: { type: DataTypes.STRING, defaultValue: 'All', validate: { isIn: [['All', 'Silver', 'Platinum']] } },
  status: { type: DataTypes.STRING, defaultValue: 'Pending', validate: { isIn: [['Pending', 'Completed', 'Cancelled']] } },
});

module.exports = CallSchedule;
