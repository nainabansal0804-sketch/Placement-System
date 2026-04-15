const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
  {
    applicationId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Application',
      required: true,
      unique:   true,   // one offer per application
    },
    studentId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Student',
      required: true,
    },
    jobId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Job',
      required: true,
    },
    companyId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Company',
      required: true,
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',   // HR user
    },

    // Offer details
    role:            { type: String, required: true, trim: true },
    ctc:             { type: Number, required: true },   // LPA
    joiningLocation: { type: String, trim: true },
    joiningDate:     Date,
    offerLetterUrl:  String,   // uploaded PDF

    // Student response
    status: {
      type:    String,
      enum:    ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    studentResponse: {
      decidedAt:       Date,
      rejectionReason: String,
    },

    issuedAt:  { type: Date, default: Date.now },
    expiresAt: Date,   // deadline for student to decide
  },
  { timestamps: true }
);

module.exports = mongoose.model('Offer', offerSchema);
