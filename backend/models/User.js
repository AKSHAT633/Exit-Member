const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true, unique: true },
  password:    { type: String, required: true },
  role:        { type: String, enum: ['Employee', 'Leader', 'HR', 'IT'], default: 'Employee' },
  department:  { type: String, default: '' },
  joiningDate: { type: Date, default: null },
  employeeId:  { type: String, default: '' },
  mobile:      { type: String, default: '' },
  leaderId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, {
  collection: 'users',
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);
