const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TblEmployee = sequelize.define('TblEmployee', {
  emp_id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  emp_code:      { type: DataTypes.STRING(255), allowNull: false },
  name:          { type: DataTypes.STRING(255), allowNull: false },
  birth_date:    { type: DataTypes.STRING(255) },
  address:       { type: DataTypes.STRING(255) },
  phone:         { type: DataTypes.STRING(255) },
  email_id:      { type: DataTypes.STRING(255), allowNull: false },
  password:      { type: DataTypes.STRING(255), allowNull: false },   // MD5 hash
  plane_password:{ type: DataTypes.STRING(255), allowNull: false },   // plain text
  father_name:   { type: DataTypes.STRING(255) },
  company_id:    { type: DataTypes.INTEGER, defaultValue: 0 },
  profile_pic:   { type: DataTypes.STRING(255) },
  joining_date:  { type: DataTypes.STRING(255) },
  department_id: { type: DataTypes.INTEGER, defaultValue: 0 },
  designation:   { type: DataTypes.STRING(255) },
  role_id:       { type: DataTypes.INTEGER, defaultValue: 0 },
  leader_id:     { type: DataTypes.STRING(255) },
  reportto:      { type: DataTypes.STRING(20), allowNull: true },
  user_type:     { type: DataTypes.SMALLINT, defaultValue: 0 }, // 1 = Admin/HR
  status:        { type: DataTypes.SMALLINT, defaultValue: 0 }, // 0 = Active
  sess_id:       { type: DataTypes.STRING(255), allowNull: true },
  login_status:  { type: DataTypes.INTEGER, defaultValue: 0 },
  sangh_code:    { type: DataTypes.STRING(255), allowNull: true },
  sangh_name:    { type: DataTypes.STRING(255), allowNull: true },
}, {
  tableName: 'tbl_employee',
  timestamps: false, // tbl_employee uses added_date / modify_date manually
});

module.exports = TblEmployee;
