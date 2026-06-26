const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Document = sequelize.define('Document', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  studentId: { type: DataTypes.INTEGER, allowNull: true }, // can be null for admin uploaded master guidance documents
  title: { type: DataTypes.STRING, allowNull: false },
  url: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false }, // e.g., 'pdf', 'image'
  status: { type: DataTypes.STRING, defaultValue: 'Pending', validate: { isIn: [['Pending', 'Verified', 'Rejected']] } },
  visibility: { type: DataTypes.STRING, defaultValue: 'All', validate: { isIn: [['All', 'Silver', 'Platinum']] } },
  description: { type: DataTypes.TEXT, allowNull: true },
  category: { type: DataTypes.STRING, defaultValue: 'General' },
  uploadedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});

module.exports = Document;
