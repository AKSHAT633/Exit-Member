const mongoose = require('mongoose');

// KT Tasks are stored as a separate collection
const ktTaskSchema = new mongoose.Schema({
  resignationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resignation', required: true },
  description:   { type: String, required: true },
  status:        { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
}, {
  collection: 'kt_tasks',
  timestamps: false,
});

ktTaskSchema.index({ resignationId: 1 });

module.exports = mongoose.model('KtTask', ktTaskSchema);
