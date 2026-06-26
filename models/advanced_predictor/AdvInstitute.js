const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const AdvInstitute = sequelize.define('AdvInstitute', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  instituteCode: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  district: {
    type: DataTypes.STRING(100)
  },
  city: {
    type: DataTypes.STRING(100)
  },
  university: {
    type: DataTypes.STRING(255)
  },
  instituteType: {
    type: DataTypes.STRING(100),
    defaultValue: 'Private'
  },
  naacGrade: {
    type: DataTypes.STRING(10)
  },
  nbaAccredited: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  nirfRanking: {
    type: DataTypes.INTEGER
  },
  placementPercentage: {
    type: DataTypes.FLOAT
  },
  averagePackage: {
    type: DataTypes.FLOAT // in Lakhs
  },
  highestPackage: {
    type: DataTypes.FLOAT // in Lakhs
  },
  fees: {
    type: DataTypes.INTEGER
  },
  hostelAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'adv_institutes',
  timestamps: true
});

module.exports = AdvInstitute;
