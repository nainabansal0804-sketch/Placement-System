const mongoose = require('mongoose');

const placementUpdateSchema = new mongoose.Schema({
  reportId:        { type: mongoose.Schema.Types.ObjectId, ref: 'PlacementReport', required: true },
  companyId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  publishedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },   // coordinator

  // Curated public fields
  companyName:     { type: String, required: true },
  logoUrl:         { type: String },
  driveDate:       { type: Date },
  totalHired:      { type: Number, default: 0 },
  highestCtc:      { type: Number },
  averageCtc:      { type: Number },
  lowestCtc:       { type: Number },
  rolesOffered:    [{ type: String }],
  message:         { type: String, maxlength: 500 },  // coordinator note

  publishedAt:     { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('PlacementUpdate', placementUpdateSchema);
