const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const DropdownMaster = sequelize.define('DropdownMaster', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    // e.g. 'streams', 'branches', 'fee_budgets', 'cities', 'categories', 'preferred_locations', 'meeting_types', 'counselling_types', 'support_categories'
  },
  value: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  label: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  isEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['category']
    }
  ]
});

module.exports = DropdownMaster;
