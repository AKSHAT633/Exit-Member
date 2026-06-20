const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Asset = sequelize.define('Asset', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  employeeId: { type: DataTypes.INTEGER, allowNull: false },
  assetName: { type: DataTypes.STRING, allowNull: false },
  assetType: { type: DataTypes.STRING },
  serialNumber: { type: DataTypes.STRING },
  returnStatus: { type: DataTypes.ENUM('Pending', 'Returned', 'Lost'), defaultValue: 'Pending' },
  condition: { type: DataTypes.ENUM('Excellent', 'Good', 'Damaged', 'Lost', 'Pending'), defaultValue: 'Pending' },
  returnedAt: { type: DataTypes.DATE },
  remarks: { type: DataTypes.TEXT },
}, {
  tableName: 'assets',
  timestamps: true,
});

module.exports = Asset;
