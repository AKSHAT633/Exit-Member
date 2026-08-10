// server/models/TblLeader.js
// Maps to the actual `tbl_leaders` collection in the database
// category: 'sewak' = Sewak (not a leader portal user)
// category: 'sanghrakshak' = Sanghrakshak — these are the LEADERS who approve resignations
const mongoose = require('mongoose');

const tblLeaderSchema = new mongoose.Schema({
  id:                  { type: Number, unique: true },
  category:            { type: String, enum: ['sewak', 'sanghrakshak'], required: true },
  emp_code:            { type: String, default: '' },
  member_name:         { type: String, default: null },
  sangh_name:          { type: String, default: null },
  sangh_code:          { type: String, default: '' },
  sort_order:          { type: Number, default: 0 },
  is_active:           { type: Number, default: 1 },
  added_by:            { type: String, default: null },
  added_on:            { type: Date, default: null },
  updated_by:          { type: String, default: null },
  updated_on:          { type: Date, default: null },
  version:             { type: Number, default: 1 },
  effective_date:      { type: Date, default: null },
  esign_by:            { type: String, default: null },
  esign_on:            { type: Date, default: null },
  esign_name:          { type: String, default: null },
  esign_designation:   { type: String, default: null },
}, {
  collection: 'tbl_leaders',
  timestamps: false,
});

tblLeaderSchema.index({ emp_code: 1 });
tblLeaderSchema.index({ sangh_code: 1, category: 1 });

module.exports = mongoose.model('TblLeader', tblLeaderSchema);
