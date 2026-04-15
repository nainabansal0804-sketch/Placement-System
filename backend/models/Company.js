const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      unique:   true,
    },

    companyName: {
      type:     String,
      required: [true, 'Company name is required'],
      trim:     true,
    },
    industry: {
      type:     String,
      required: [true, 'Industry is required'],
      enum: [
        'Information Technology',
        'Finance / Banking',
        'Consulting',
        'Manufacturing',
        'Healthcare',
        'E-Commerce',
        'Automotive',
        'Telecom',
        'Education',
        'Other',
      ],
    },
    website:     { type: String, trim: true },
    description: { type: String, maxlength: 2000 },
    logoUrl:        { type: String, default: null },
    logoPublicId:   { type: String, default: null },

    // HR contact
    hrName:        { type: String, trim: true },
    hrPhone:       { type: String, trim: true },
    hrDesignation: { type: String, trim: true },

    // Location
    headquartersCity:    { type: String, trim: true },
    headquartersCountry: { type: String, trim: true, default: 'India' },
    officeLocations:     [{ type: String }],

    // Info
    totalEmployees: String,   // e.g. "500–1000"
    foundedYear:    Number,
    linkedinUrl:    String,
    glassdoorUrl:   String,

    // Platform controls
    isVerified: { type: Boolean, default: false },

    registrationStatus: {
      type:    String,
      enum:    ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    registrationNote: String,   // coordinator's approval/rejection note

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

module.exports = mongoose.model('Company', companySchema);
