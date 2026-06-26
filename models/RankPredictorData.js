const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const RankPredictorData = sequelize.define('RankPredictData', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  branch: { type: DataTypes.STRING, allowNull: false },
  stream: { type: DataTypes.STRING, allowNull: false },
  percentile: { type: DataTypes.FLOAT, allowNull: false },
  rank: { type: DataTypes.INTEGER, allowNull: false },
});

module.exports = RankPredictorData;
