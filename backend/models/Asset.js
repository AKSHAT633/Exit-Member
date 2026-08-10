const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  employeeId:   { type: Number, required: true },
  assetName:    { type: String, required: true },
  assetType:    { type: String, default: '' },
  serialNumber: { type: String, default: '' },
  returnStatus: { type: String, enum: ['Pending', 'Returned', 'Lost'], default: 'Pending' },
  condition:    { type: String, enum: ['Excellent', 'Good', 'Damaged', 'Lost', 'Pending'], default: 'Pending' },
  returnedAt:   { type: Date, default: null },
  remarks:      { type: String, default: '' },
}, {
  collection: 'assets',
  timestamps: true,
});

module.exports = mongoose.model('Asset', assetSchema);
