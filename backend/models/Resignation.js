const mongoose = require('mongoose');

const resignationSchema = new mongoose.Schema({
  employeeId:           { type: String, required: true },
  leaderId:             { type: String, default: null },
  reason:               { type: String, required: true },
  detailedReason:       { type: String, required: true },
  resignationDate:      { type: Date, default: Date.now },
  lastWorkingDay:       { type: Date, required: true },
  exitType:             { type: String, enum: ['Resignation', 'Termination'], default: 'Resignation' },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Revoked', 'Completed', 'Terminated', 'Withdrawn'],
    default: 'Pending'
  },
  leaderComment:               { type: String, default: '' },
  hrComment:                   { type: String, default: '' },
  lastWorkingDayChangeReason:  { type: String, default: '' },
  employeeRevokeReason:        { type: String, default: '' },
  ktDocumentUrl:               { type: String, default: '' },
  ktSuccessor:                 { type: String, default: '' },
  ktSuccessors:                { type: [String], default: [] },   // Native array — no JSON.parse needed!
  ktCompletionPercentage:      { type: Number, default: 0 },
  ktNotes:                     { type: String, default: '' },
  exitInterviewCompleted:      { type: Boolean, default: false },
  settlementCompleted:         { type: Boolean, default: false },
  personalEmail:               { type: String, default: '' },
  personalPhone:               { type: String, default: '' },
  communicationAddress:        { type: String, default: '' },
  assetReturnMethod:           { type: String, default: 'In-Person' },
  assetReturnDate:             { type: String, default: '' },
  assetReturnTimeSlot:         { type: String, default: '' },
  revokeResponse:              { type: String, enum: ['AcceptRevoke', 'ResubmitToLeader', null], default: null },
  revokeComment:               { type: String, default: '' },
  farewellEmailSent:           { type: Boolean, default: false },
}, {
  collection: 'resignations',
  timestamps: true,
});

resignationSchema.index({ employeeId: 1 });
resignationSchema.index({ leaderId: 1 });

module.exports = mongoose.model('Resignation', resignationSchema);
