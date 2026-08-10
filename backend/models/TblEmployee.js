const mongoose = require('mongoose');

const tblEmployeeSchema = new mongoose.Schema({
  emp_id:        { type: Number, required: true, unique: true },
  emp_code:      { type: String, required: true },
  name:          { type: String, required: true },
  birth_date:    { type: String, default: '' },
  address:       { type: String, default: '' },
  phone:         { type: String, default: '' },
  email_id:      { type: String, required: true },
  password:      { type: String, required: true },     // MD5 hash
  plane_password:{ type: String },     // plain text
  father_name:   { type: String, default: '' },
  company_id:    { type: Number, default: 0 },
  profile_pic:   { type: String, default: '' },
  joining_date:  { type: String, default: '' },
  department_id: { type: Number, default: 0 },
  designation:   { type: String, default: '' },
  role_id:       { type: Number, default: 0 },
  leader_id:     { type: String, default: '' },
  reportto:      { type: String, default: null },
  user_type:     { type: Number, default: 0 },         // 1 = Admin/HR
  status:        { type: Number, default: 0 },         // 0 = Active
  sess_id:       { type: String, default: null },
  login_status:  { type: Number, default: 0 },
  sangh_code:    { type: String, default: null },
  sangh_name:    { type: String, default: null },
}, {
  collection: 'tbl_employees',
  timestamps: false,     // tbl_employee uses added_date / modify_date manually
});

// Index on emp_code for fast lookups
tblEmployeeSchema.index({ emp_code: 1 });
tblEmployeeSchema.index({ leader_id: 1 });
tblEmployeeSchema.index({ sangh_code: 1 });

module.exports = mongoose.model('TblEmployee', tblEmployeeSchema);
