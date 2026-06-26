const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const CollegeCutoff = sequelize.define('CollegeCutoff', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  collegeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  branch: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  examType: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isIn: [['MHT-CET', 'JEE Main', 'DSE']] },
  },
  gender: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Co-Ed',
    validate: { isIn: [['Co-Ed', 'Female']] },
  },
  cutoffPercentile: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  cutoffRank: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 2025
  },
  capRound: {
    type: DataTypes.STRING,
    defaultValue: 'CAP Round 1',
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['collegeId', 'examType', 'category', 'branch']
    }
  ]
});

module.exports = CollegeCutoff;
