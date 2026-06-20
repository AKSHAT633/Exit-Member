const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// KT Tasks are stored as a separate table (was nested array in MongoDB)
const KtTask = sequelize.define('KtTask', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  resignationId: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.ENUM('Pending', 'Completed'), defaultValue: 'Pending' },
}, {
  tableName: 'kt_tasks',
  timestamps: false,
});

module.exports = KtTask;
