const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Settlement = sequelize.define('Settlement', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.STRING, allowNull: false },
  resignationId: { type: DataTypes.INTEGER, allowNull: false },
  baseSalary: { type: DataTypes.FLOAT, allowNull: false },
  leaveEncashment: { type: DataTypes.FLOAT, defaultValue: 0 },
  bonus: { type: DataTypes.FLOAT, defaultValue: 0 },
  deductions: { type: DataTypes.FLOAT, defaultValue: 0 },
  netAmount: { type: DataTypes.FLOAT, allowNull: false },
  status: { type: DataTypes.ENUM('Pending', 'Completed'), defaultValue: 'Pending' },
  remarks: { type: DataTypes.TEXT },
}, {
  tableName: 'settlements',
  timestamps: true,
});

module.exports = Settlement;
