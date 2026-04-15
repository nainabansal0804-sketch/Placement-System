const mongoose = require('mongoose');

// Status lifecycle:
// applied → shortlisted → in_interview → selected → offered
//        ↘ rejected (possible at any stage)
//        ↘ withdrawn (student pulls out)

const applicationSchema = new mongoose.Schema(
  {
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

    coverNote: { type: String, maxlength: 1000 },

    status: {
      type:    String,
      enum:    ['applied', 'shortlisted', 'in_interview', 'selected', 'offered', 'rejected', 'withdrawn'],
      default: 'applied',
    },

    // Rejection details (when status = 'rejected')
    rejectedAt: {
      round:    Number,
      reason:   String,
      feedback: String,
    },

    // Full status history — shown as a timeline to the student
    timeline: [
      {
        status:    String,
        changedAt: { type: Date, default: Date.now },
        note:      String,
      },
    ],

    // Snapshot of resume URL at time of application
    resumeUrl: String,
    customResumeUsed: { type: Boolean, default: false },  // true when student uploaded a job-specific resume
  },
  { timestamps: true }
);

// One student can apply to a job only once
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
