const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Stat = sequelize.define('Stat', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  label: { type: DataTypes.STRING, allowNull: false },
  value: { type: DataTypes.STRING, allowNull: false },
  iconName: { type: DataTypes.STRING, allowNull: false },
  colorClass: { type: DataTypes.STRING, allowNull: false },
  bgClass: { type: DataTypes.STRING, allowNull: false },
});

const FAQ = sequelize.define('FAQ', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  question: { type: DataTypes.STRING, allowNull: false },
  answer: { type: DataTypes.TEXT, allowNull: false },
});

const ProcessStep = sequelize.define('ProcessStep', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  stepNumber: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  iconName: { type: DataTypes.STRING, allowNull: false },
});

const RoadmapStep = sequelize.define('RoadmapStep', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  phase: { type: DataTypes.STRING, allowNull: false },
});

const PricingPlan = sequelize.define('PricingPlan', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.STRING, allowNull: false },
  oldPrice: { type: DataTypes.STRING, allowNull: false },
  badge: { type: DataTypes.STRING, allowNull: false },
  iconName: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  features: {
    type: DataTypes.TEXT, // or NVARCHAR(MAX)
    allowNull: false,

    get() {
      const value = this.getDataValue('features');
      return value ? JSON.parse(value) : [];
    },

    set(value) {
      this.setDataValue('features', JSON.stringify(value));
    }
  },
  buttonText: { type: DataTypes.STRING, allowNull: false },
  isHighlighted: { type: DataTypes.BOOLEAN, defaultValue: false },
});

const CreatorProfile = sequelize.define('CreatorProfile', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  imageUrl: { type: DataTypes.STRING, allowNull: true },
  // Can expand with more fields if needed
});

module.exports = {
  Stat,
  FAQ,
  ProcessStep,
  RoadmapStep,
  PricingPlan,
  CreatorProfile
};
