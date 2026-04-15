const mongoose = require('mongoose');

const placementReportSchema = new mongoose.Schema(
  {
    companyId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    jobId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    driveDate:             Date,
    totalStudentsInvited:  { type: Number, default: 0 },
    totalStudentsAppeared: { type: Number, default: 0 },
    totalHired:            { type: Number, default: 0 },   // not required — allows draft saves

    rolesAndPackages: [
      {
        role:             { type: String },
        numberOfOpenings: { type: Number },
        ctcOffered:       { type: Number },
        joiningLocation:  { type: String },
      },
    ],

    averageCtc: Number,
    highestCtc: Number,
    lowestCtc:  Number,

    futureScope:     { type: String, maxlength: 2000 },
    additionalPerks: { type: String, maxlength: 1000 },
    companyFeedback: { type: String, maxlength: 2000 },

    status: {
      type:    String,
      enum:    ['draft', 'submitted', 'acknowledged'],
      default: 'draft',
    },
    publishedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlacementReport', placementReportSchema);
