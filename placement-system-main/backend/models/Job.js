const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Company',
      required: true,
    },

    title:       { type: String, required: [true, 'Job title is required'], trim: true },
    description: { type: String, required: [true, 'Job description is required'], maxlength: 5000 },
    responsibilities: [String],
    skillsRequired:   [{ type: String, trim: true }],
    preferredSkills:  [{ type: String, trim: true }],

    jobType: {
      type:    String,
      enum:    ['Full-Time', 'Internship', 'Part-Time', 'Contract'],
      default: 'Full-Time',
    },

    // Package
    ctcMin:  Number,   // LPA — for full-time
    ctcMax:  Number,
    stipend: Number,   // monthly — for internships

    // Eligibility
    cgpaCutoff: { type: Number, min: 0, max: 10, default: 0 },
    eligibleDepartments: [
      {
        type: String,
        enum: ['Shift 1', 'Shift 2', 'All'],
      },
    ],
    eligibleBatches:      [String],
    activeBacklogsAllowed: { type: Number, default: 0 },

    // Logistics
    location:        { type: String, trim: true },
    workMode:        { type: String, enum: ['On-site', 'Remote', 'Hybrid'], default: 'On-site' },
    bond:            { type: String, trim: true },   // e.g. "2 years" or "None"
    numberOfOpenings: { type: Number, default: 1 },

    // Dates
    applicationDeadline: Date,
    driveDate:           Date,

    // Round-wise selection process
    selectionProcess: [
      {
        round:       Number,
        name:        String,   // e.g. "Aptitude Test", "Technical Round 1"
        description: String,
      },
    ],

    status: {
      type:    String,
      enum:    ['draft', 'published', 'paused', 'closed'],
      default: 'draft',
    },
    publishedAt: Date,
  },
  { timestamps: true }
);

// Text index for search
jobSchema.index({ title: 'text', description: 'text', skillsRequired: 'text' });

module.exports = mongoose.model('Job', jobSchema);
