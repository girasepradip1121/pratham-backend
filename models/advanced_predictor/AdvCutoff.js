const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const AdvCutoff = sequelize.define('AdvCutoff', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  academicYear: {
    type: DataTypes.INTEGER, // e.g. 2023 for 2023-2024
    allowNull: false
  },
  capRound: {
    type: DataTypes.INTEGER, // 1, 2, 3
    allowNull: false
  },
  instituteId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  branchId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(50), // OPEN, OBC, SC, ST, NT1, NT2, NT3, VJ
    allowNull: false
  },
  gender: {
    type: DataTypes.STRING(10), // G (General), L (Ladies)
    defaultValue: 'G'
  },
  seatType: {
    type: DataTypes.STRING(20), // HU, OHU, State, AI
    allowNull: false
  },
  openingRank: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  closingRank: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  closingPercentile: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  choiceCode: {
    type: DataTypes.STRING(50), // The exact choice code used in CAP form
    allowNull: true
  }
}, {
  tableName: 'adv_cutoffs',
  timestamps: true,
  indexes: [
    {
      fields: ['instituteId']
    },
    {
      fields: ['branchId']
    },
    {
      fields: ['academicYear', 'capRound']
    },
    {
      fields: ['category', 'gender', 'seatType']
    }
  ]
});

module.exports = AdvCutoff;
