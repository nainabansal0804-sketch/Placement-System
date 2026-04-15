const Query   = require('../models/Query');
const Student = require('../models/Student');
const Job     = require('../models/Job');

// POST /api/queries   — student posts a question on a JD
const createQuery = async (req, res) => {
  const { jobId, question } = req.body;
  if (!jobId || !question) return res.status(400).json({ success: false, message: 'jobId and question are required.' });

  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });

  const job = await Job.findById(jobId);
  if (!job || job.status !== 'published') return res.status(404).json({ success: false, message: 'Job not found.' });

  const query = await Query.create({
    studentId: student._id,
    jobId,
    companyId: job.companyId,
    question,
  });

  res.status(201).json({ success: true, message: 'Query submitted.', query });
};

// GET /api/queries/job/:jobId   — all public answered queries for a JD (visible to all students)
const getJobQueries = async (req, res) => {
  const queries = await Query.find({ jobId: req.params.jobId, isPublic: true })
    .populate('studentId', 'userId')
    .sort({ createdAt: -1 });

  // Mask student identity on public queries
  const sanitised = queries.map(q => ({
    _id:        q._id,
    question:   q.question,
    answer:     q.answer,
    isAnswered: q.isAnswered,
    createdAt:  q.createdAt,
    answeredAt: q.answeredAt,
  }));

  res.json({ success: true, queries: sanitised });
};

// GET /api/queries/my   — student's own queries
const getMyQueries = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  const queries = await Query.find({ studentId: student._id })
    .populate('jobId',     'title')
    .populate('companyId', 'companyName')
    .sort({ createdAt: -1 });

  res.json({ success: true, queries });
};

// PUT /api/queries/:id/answer   — HR answers a query
const answerQuery = async (req, res) => {
  const { answer } = req.body;
  if (!answer) return res.status(400).json({ success: false, message: 'Answer is required.' });

  const query = await Query.findById(req.params.id).populate('jobId', 'companyId');
  if (!query) return res.status(404).json({ success: false, message: 'Query not found.' });

  // Verify the HR belongs to that company
  const Company = require('../models/Company');
  const company = await Company.findOne({ userId: req.user._id });
  if (!company || company._id.toString() !== query.companyId.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorised to answer this query.' });
  }

  query.answer      = answer;
  query.answeredBy  = req.user._id;
  query.answeredAt  = new Date();
  query.isAnswered  = true;
  await query.save();

  res.json({ success: true, message: 'Query answered.', query });
};

module.exports = { createQuery, getJobQueries, getMyQueries, answerQuery };

// GET /api/queries/hr  — all queries for HR's company JDs
const getHRQueries = async (req, res) => {
  const Company = require('../models/Company');
  const company = await Company.findOne({ userId: req.user._id });
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });

  const queries = await Query.find({ companyId: company._id })
    .populate('studentId', 'rollNumber')
    .populate('jobId', 'title')
    .sort({ createdAt: -1 });

  res.json({ success: true, queries });
};

// Add to exports
module.exports.getHRQueries = getHRQueries;
