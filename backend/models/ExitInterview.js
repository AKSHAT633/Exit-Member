const mongoose = require('mongoose');

const exitInterviewSchema = new mongoose.Schema({
  employeeId:          { type: String, required: true },
  resignationId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Resignation', required: true },
  reasonForLeaving:    { type: String, required: true },
  workCultureRating:   { type: Number, required: true },
  managerSupportRating:{ type: Number, required: true },
  wouldRejoin:         { type: String, enum: ['Yes', 'No', 'Maybe'], required: true },
  improvements:        { type: String, default: '' },
  isAnonymous:         { type: Boolean, default: false },
  sentimentScore:      { type: Number, default: null },
}, {
  collection: 'exit_interviews',
  timestamps: true,
});

module.exports = mongoose.model('ExitInterview', exitInterviewSchema);
