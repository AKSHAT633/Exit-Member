const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ExitInterview = sequelize.define('ExitInterview', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.STRING, allowNull: false },
  resignationId: { type: DataTypes.INTEGER, allowNull: false },
  reasonForLeaving: { type: DataTypes.TEXT, allowNull: false },
  workCultureRating: { type: DataTypes.INTEGER, allowNull: false },
  managerSupportRating: { type: DataTypes.INTEGER, allowNull: false },
  wouldRejoin: { type: DataTypes.ENUM('Yes', 'No', 'Maybe'), allowNull: false },
  improvements: { type: DataTypes.TEXT },
  isAnonymous: { type: DataTypes.BOOLEAN, defaultValue: false },
  sentimentScore: { type: DataTypes.FLOAT },
}, {
  tableName: 'exit_interviews',
  timestamps: true,
});

module.exports = ExitInterview;
