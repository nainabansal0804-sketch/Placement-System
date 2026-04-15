const mongoose = require('mongoose');

const querySchema = new mongoose.Schema(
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

    question: {
      type:      String,
      required:  [true, 'Question cannot be empty'],
      maxlength: 1000,
      trim:      true,
    },

    answer: {
      type:      String,
      maxlength: 2000,
      trim:      true,
      default:   null,
    },
    answeredBy: {
      type:    mongoose.Schema.Types.ObjectId,
      ref:     'User',   // HR user
      default: null,
    },
    answeredAt: { type: Date, default: null },

    isAnswered: { type: Boolean, default: false },

    // Public = visible to all students on that JD page (like a FAQ)
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Query', querySchema);
