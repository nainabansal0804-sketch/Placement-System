const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      unique:   true,
    },

    // Basic info
    rollNumber: {
      type:      String,
      required:  [true, 'Roll number is required'],
      unique:    true,
      trim:      true,
      uppercase: true,
    },
    department: {
      type:     String,
      required: [true, 'Department is required'],
      enum: ['Shift 1', 'Shift 2'],
    },
    batch:  { type: String, required: [true, 'Batch is required'] },
    gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer not to say'] },
    phone:  { type: String, trim: true },
    dateOfBirth: Date,
    address: { type: String, trim: true },

    // Academics
    cgpa:             { type: Number, min: 0, max: 10, default: 0 },
    tenthPercent:     { type: Number, min: 0, max: 100 },
    twelthPercent:    { type: Number, min: 0, max: 100 },
    activeBacklogs:   { type: Number, default: 0 },
    totalBacklogs:    { type: Number, default: 0 },

    // Documents & links
    resumeUrl:      { type: String, default: null },
    resumePublicId: { type: String, default: null },
    photoUrl:       { type: String, default: null },
    linkedinUrl:    { type: String, trim: true },
    githubUrl:      { type: String, trim: true },
    portfolioUrl:   { type: String, trim: true },

    // Skills and extras
    skills: [{ type: String, trim: true }],
    certifications: [
      {
        name:   String,
        issuer: String,
        year:   Number,
      },
    ],
    projects: [
      {
        title:       String,
        description: String,
        techStack:   [String],
        link:        String,
      },
    ],

    // Placement outcome
    placementStatus: {
      type:    String,
      enum:    ['not_placed', 'placed', 'opted_out'],
      default: 'not_placed',
    },
    placedAt: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     'Company',
      default: null,
    },

    // DS Score & Badge
    dsScore: { type: Number, min: 0, max: 100, default: 0 },   // Aptitude / DS test score out of 100
    badge: {
      type:    String,
      enum:    ['Elite', 'Gold', 'Silver', 'Bronze', null],
      default: null,
    },
    badgeScore: { type: Number, default: 0 },   // computed composite score

    // Mentor opt-in (for Digital Doppelgänger matching)
    isMentorOptIn: { type: Boolean, default: false },

    // Suspension (by coordinator)
    isSuspended:      { type: Boolean, default: false },
    suspensionReason: { type: String, default: null },
    suspendedBy: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
