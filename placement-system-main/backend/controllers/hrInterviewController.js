const Interview   = require('../models/Interview');
const Application = require('../models/Application');
const Company     = require('../models/Company');

const getCompany = async (userId) => Company.findOne({ userId });

// POST /api/interviews/hr   — schedule an interview round
const scheduleInterview = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });

  const {
    applicationId, roundNumber, roundName, roundType,
    scheduledAt, durationMinutes, venue, meetLink, instructions, interviewerName,
  } = req.body;

  const app = await Application.findOne({ _id: applicationId, companyId: company._id });
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
  if (!['shortlisted', 'in_interview'].includes(app.status)) {
    return res.status(400).json({ success: false, message: 'Student must be shortlisted before scheduling an interview.' });
  }

  const interview = await Interview.create({
    applicationId,
    studentId:   app.studentId,
    jobId:       app.jobId,
    companyId:   company._id,
    scheduledBy: req.user._id,
    roundNumber, roundName, roundType,
    scheduledAt, durationMinutes,
    venue, meetLink, instructions, interviewerName,
  });

  // Move application to in_interview
  if (app.status === 'shortlisted') {
    app.status = 'in_interview';
    app.timeline.push({ status: 'in_interview', note: `Round ${roundNumber} scheduled.` });
    await app.save();
  }

  res.status(201).json({ success: true, message: 'Interview scheduled.', interview });
};

// GET /api/interviews/hr?jobId=&applicationId=
const getInterviews = async (req, res) => {
  const company = await getCompany(req.user._id);
  const { jobId, applicationId } = req.query;
  const filter = { companyId: company._id };
  if (jobId)         filter.jobId         = jobId;
  if (applicationId) filter.applicationId = applicationId;

  const interviews = await Interview.find(filter)
    .populate('studentId', 'rollNumber department')
    .populate('jobId', 'title')
    .sort({ scheduledAt: 1 });

  // Attach student user name
  const Student = require('../models/Student');
  const populated = await Promise.all(interviews.map(async iv => {
    const obj = iv.toObject();
    const student = await Student.findById(iv.studentId).populate('userId', 'name email');
    obj.studentName  = student?.userId?.name  || '';
    obj.studentEmail = student?.userId?.email || '';
    return obj;
  }));

  res.json({ success: true, interviews: populated });
};

// PUT /api/interviews/hr/:id/result   — mark round outcome
const markResult = async (req, res) => {
  const { result, feedback } = req.body;
  if (!result) return res.status(400).json({ success: false, message: 'result is required.' });

  const company = await getCompany(req.user._id);
  const interview = await Interview.findOne({ _id: req.params.id, companyId: company._id });
  if (!interview) return res.status(404).json({ success: false, message: 'Interview not found.' });

  interview.result   = result;
  interview.feedback = feedback || '';
  await interview.save();

  // If student failed this round → reject the application automatically
  if (result === 'failed') {
    await Application.findByIdAndUpdate(interview.applicationId, {
      status:     'rejected',
      rejectedAt: { round: interview.roundNumber, reason: 'Did not clear interview round.', feedback },
      $push: { timeline: { status: 'rejected', note: `Failed Round ${interview.roundNumber}.` } },
    });
  }

  res.json({ success: true, message: 'Result updated.', interview });
};

// PUT /api/interviews/hr/:id  — update schedule details
const updateInterview = async (req, res) => {
  const company = await getCompany(req.user._id);
  const interview = await Interview.findOne({ _id: req.params.id, companyId: company._id });
  if (!interview) return res.status(404).json({ success: false, message: 'Interview not found.' });

  const allowed = ['scheduledAt','durationMinutes','venue','meetLink','instructions','roundName','interviewerName'];
  allowed.forEach(f => { if (req.body[f] !== undefined) interview[f] = req.body[f]; });
  await interview.save();
  res.json({ success: true, message: 'Interview updated.', interview });
};

module.exports = { scheduleInterview, getInterviews, markResult, updateInterview };
