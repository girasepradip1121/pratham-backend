const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Plan = sequelize.define('Plan', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  name: {
    type: DataTypes.STRING,
    allowNull: false,
    // ❌ unique: true removed (SQL Server sync issue)
  },

  price: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  features: {
    type: DataTypes.TEXT, // JSON replaced
    allowNull: true,

    get() {
      const value = this.getDataValue('features');
      return value ? JSON.parse(value) : [];
    },

    set(value) {
      this.setDataValue('features', JSON.stringify(value || []));
    }
  },

  benefits: {
    type: DataTypes.TEXT, // JSON replaced
    allowNull: true,

    get() {
      const value = this.getDataValue('benefits');
      return value ? JSON.parse(value) : [];
    },

    set(value) {
      this.setDataValue('benefits', JSON.stringify(value || []));
    }
  },

}, {
  timestamps: true,

  indexes: [
    {
      unique: true,
      fields: ['name']
    }
  ]
});

module.exports = Plan;