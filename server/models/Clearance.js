const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Clearance = sequelize.define('Clearance', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  resignationId: { type: DataTypes.INTEGER, allowNull: false },
  department: { type: DataTypes.ENUM('IT', 'HR'), allowNull: false },
  status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'), defaultValue: 'Pending' },
  comment: { type: DataTypes.TEXT },
  approvedBy: { type: DataTypes.INTEGER, allowNull: true },
  details: { type: DataTypes.JSON, defaultValue: {} },
}, {
  tableName: 'clearances',
  timestamps: true,
});

module.exports = Clearance;
