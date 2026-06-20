// server/models/TblLeader.js
// Maps to the actual `tbl_leaders` table in the database
// category: 'sewak' = Sewak (not a leader portal user)
// category: 'sanghrakshak' = Sanghrakshak — these are the LEADERS who approve resignations
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TblLeader = sequelize.define('TblLeader', {
  id:                  { type: DataTypes.INTEGER,     primaryKey: true, autoIncrement: true },
  category:            { type: DataTypes.ENUM('sewak', 'sanghrakshak'), allowNull: false },
  emp_code:            { type: DataTypes.STRING(20),   allowNull: true,  defaultValue: '' }, // Leader's emp_code
  member_name:         { type: DataTypes.STRING(150),  allowNull: true },
  sangh_name:          { type: DataTypes.STRING(200),  allowNull: true },
  sangh_code:          { type: DataTypes.STRING(20),   allowNull: true,  defaultValue: '' },
  sort_order:          { type: DataTypes.INTEGER,      allowNull: true,  defaultValue: 0 },
  is_active:           { type: DataTypes.TINYINT,      allowNull: true,  defaultValue: 1 },
  added_by:            { type: DataTypes.STRING(20),   allowNull: true },
  added_on:            { type: DataTypes.DATE,         allowNull: true },
  updated_by:          { type: DataTypes.STRING(20),   allowNull: true },
  updated_on:          { type: DataTypes.DATE,         allowNull: true },
  version:             { type: DataTypes.INTEGER,      allowNull: true,  defaultValue: 1 },
  effective_date:      { type: DataTypes.DATEONLY,     allowNull: true },
  esign_by:            { type: DataTypes.STRING(20),   allowNull: true },
  esign_on:            { type: DataTypes.DATE,         allowNull: true },
  esign_name:          { type: DataTypes.STRING(100),  allowNull: true },
  esign_designation:   { type: DataTypes.STRING(100),  allowNull: true },
}, {
  tableName:  'tbl_leaders',   // ← actual DB table name
  timestamps: false,
});

module.exports = TblLeader;
