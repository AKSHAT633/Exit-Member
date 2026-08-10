const mongoose = require('mongoose');

const clearanceSchema = new mongoose.Schema({
  resignationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resignation', required: true },
  department:    { type: String, enum: ['IT', 'HR'], required: true },
  status:        { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  comment:       { type: String, default: '' },
  approvedBy:    { type: Number, default: null },
  details:       { type: mongoose.Schema.Types.Mixed, default: {} },
}, {
  collection: 'clearances',
  timestamps: true,
});

clearanceSchema.index({ resignationId: 1 });

module.exports = mongoose.model('Clearance', clearanceSchema);
