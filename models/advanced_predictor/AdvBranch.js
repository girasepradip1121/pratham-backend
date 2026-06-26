const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const AdvBranch = sequelize.define('AdvBranch', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  branchCode: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  type: {
    type: DataTypes.STRING(50), // 'Engineering', 'Pharmacy', 'DSY'
    allowNull: false,
    defaultValue: 'Engineering'
  }
}, {
  tableName: 'adv_branches',
  timestamps: true
});

module.exports = AdvBranch;
