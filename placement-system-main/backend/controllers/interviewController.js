const Interview = require('../models/Interview');
const Student   = require('../models/Student');

// GET /api/interviews/my   — all interviews for the logged-in student
const getMyInterviews = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  const { upcoming } = req.query;
  const filter = { studentId: student._id };
  if (upcoming === 'true') {
    filter.scheduledAt = { $gte: new Date() };
    filter.result = 'pending';
  }

  const interviews = await Interview.find(filter)
    .populate('jobId',     'title jobType')
    .populate('companyId', 'companyName logoUrl')
    .sort({ scheduledAt: 1 });

  res.json({ success: true, interviews });
};

module.exports = { getMyInterviews };
