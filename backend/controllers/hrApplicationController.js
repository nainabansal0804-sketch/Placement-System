const Application = require('../models/Application');
const Company     = require('../models/Company');
const Student     = require('../models/Student');
const User        = require('../models/User');

const getCompany = async (userId) => Company.findOne({ userId });

// GET /api/applications/hr?jobId=&status=
const getApplications = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });

  const { jobId, status } = req.query;
  const filter = { companyId: company._id };
  if (jobId)  filter.jobId  = jobId;
  if (status) filter.status = status;

  const apps = await Application.find(filter)
    .populate({
      path:     'studentId',
      populate: { path: 'userId', select: 'name email' },
    })
    .populate('jobId', 'title jobType ctcMin ctcMax')
    .sort({ createdAt: -1 });

  res.json({ success: true, applications: apps });
};

// GET /api/applications/hr/:id
const getApplication = async (req, res) => {
  const company = await getCompany(req.user._id);
  const app = await Application.findOne({ _id: req.params.id, companyId: company._id })
    .populate({
      path:     'studentId',
      populate: { path: 'userId', select: 'name email' },
    })
    .populate('jobId');

  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });

  const Interview = require('../models/Interview');
  const interviews = await Interview.find({ applicationId: app._id }).sort({ roundNumber: 1 });

  const Offer = require('../models/Offer');
  const offer = await Offer.findOne({ applicationId: app._id });

  res.json({ success: true, application: app, interviews, offer });
};

// PUT /api/applications/hr/:id/shortlist
const shortlistApplication = async (req, res) => {
  const company = await getCompany(req.user._id);
  const app = await Application.findOne({ _id: req.params.id, companyId: company._id });
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
  if (!['applied'].includes(app.status)) {
    return res.status(400).json({ success: false, message: `Cannot shortlist an application with status: ${app.status}` });
  }

  app.status = 'shortlisted';
  app.timeline.push({ status: 'shortlisted', note: 'Shortlisted by HR.' });
  await app.save();
  res.json({ success: true, message: 'Application shortlisted.', application: app });
};

// PUT /api/applications/hr/:id/reject
const rejectApplication = async (req, res) => {
  const { round, reason, feedback } = req.body;
  const company = await getCompany(req.user._id);
  const app = await Application.findOne({ _id: req.params.id, companyId: company._id });
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
  if (['rejected', 'withdrawn', 'offered'].includes(app.status)) {
    return res.status(400).json({ success: false, message: `Cannot reject application with status: ${app.status}` });
  }

  app.status     = 'rejected';
  app.rejectedAt = { round: round || null, reason: reason || '', feedback: feedback || '' };
  app.timeline.push({ status: 'rejected', note: reason || 'Rejected by HR.' });
  await app.save();
  res.json({ success: true, message: 'Application rejected.', application: app });
};

// PUT /api/applications/hr/:id/select  — move to 'selected' after all interview rounds
const selectApplication = async (req, res) => {
  const company = await getCompany(req.user._id);
  const app = await Application.findOne({ _id: req.params.id, companyId: company._id });
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });

  app.status = 'selected';
  app.timeline.push({ status: 'selected', note: 'Selected by HR after all rounds.' });
  await app.save();
  res.json({ success: true, message: 'Candidate marked as selected.', application: app });
};

module.exports = { getApplications, getApplication, shortlistApplication, rejectApplication, selectApplication };

// GET /api/applications/hr/:id/student-profile  — full student profile for recruiter view
const getStudentFullProfile = async (req, res) => {
  const Company = require('../models/Company');
  const company = await Company.findOne({ userId: req.user._id });
  const app     = await require('../models/Application').findOne({ _id: req.params.id, companyId: company._id });
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });

  const student = await require('../models/Student').findById(app.studentId)
    .populate('userId', 'name email createdAt');
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  res.json({ success: true, student, application: app });
};

module.exports.getStudentFullProfile = getStudentFullProfile;
