// server/models/TblSanghrakshaks.js
const mongoose = require('mongoose');

const tblSanghrakshaksSchema = new mongoose.Schema({
  id:                  { type: Number, unique: true },
  sangh_name:          { type: String, required: true },
  sangh_code:          { type: String, default: '' },
  sanghrakshak_name:   { type: String, required: true },
  emp_code:            { type: String, default: '' },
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
  collection: 'tbl_sanghrakshaks',
  timestamps: false,
});

module.exports = mongoose.model('TblSanghrakshaks', tblSanghrakshaksSchema);
