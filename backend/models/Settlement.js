const mongoose = require('mongoose');

const settlementSchema = new mongoose.Schema({
  employeeId:      { type: String, required: true },
  resignationId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Resignation', required: true },
  baseSalary:      { type: Number, required: true },
  leaveEncashment: { type: Number, default: 0 },
  bonus:           { type: Number, default: 0 },
  deductions:      { type: Number, default: 0 },
  netAmount:       { type: Number, required: true },
  status:          { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
  remarks:         { type: String, default: '' },
}, {
  collection: 'settlements',
  timestamps: true,
});

settlementSchema.index({ resignationId: 1 });

module.exports = mongoose.model('Settlement', settlementSchema);
