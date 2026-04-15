const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    applicationId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Application',
      required: true,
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
    scheduledBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',   // company HR
      required: true,
    },

    roundNumber: { type: Number, required: true, min: 1 },
    roundName:   { type: String, trim: true },   // e.g. "HR Round", "Technical Round 2"
    roundType: {
      type:    String,
      enum:    ['online', 'offline', 'telephonic', 'video'],
      default: 'offline',
    },

    scheduledAt:     { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },

    // Where
    venue:    { type: String, trim: true },   // offline
    meetLink: { type: String, trim: true },   // online/video

    instructions:    { type: String },
    interviewerName: { type: String },

    // Outcome — set by HR after the round
    result: {
      type:    String,
      enum:    ['pending', 'passed', 'failed', 'no_show', 'rescheduled'],
      default: 'pending',
    },
    feedback: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Interview', interviewSchema);
