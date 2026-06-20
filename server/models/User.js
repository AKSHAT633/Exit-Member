const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('Employee', 'Leader', 'HR', 'IT'), defaultValue: 'Employee' },
  department: { type: DataTypes.STRING },
  joiningDate: { type: DataTypes.DATE },
  employeeId: { type: DataTypes.STRING },
  mobile: { type: DataTypes.STRING },
  leaderId: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'users',
  timestamps: true,
});

module.exports = User;
