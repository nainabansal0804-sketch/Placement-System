const Application = require('../models/Application');
const Student     = require('../models/Student');
const Job         = require('../models/Job');

// POST /api/applications   — student applies to a job
const applyToJob = async (req, res) => {
  const { jobId, coverNote, customResumeUrl } = req.body;
  if (!jobId) return res.status(400).json({ success: false, message: 'jobId is required.' });

  const student = await Student.findOne({ userId: req.user._id });
  if (!student)      return res.status(404).json({ success: false, message: 'Student profile not found.' });
  if (student.isSuspended) return res.status(403).json({ success: false, message: 'Your account is suspended.' });
  if (student.placementStatus === 'placed') return res.status(400).json({ success: false, message: 'You are already placed.' });
  if (!student.resumeUrl) return res.status(400).json({ success: false, message: 'Please upload your resume before applying.' });

  const job = await Job.findById(jobId);
  if (!job || job.status !== 'published') return res.status(404).json({ success: false, message: 'Job not found or not open.' });
  if (job.applicationDeadline && new Date() > job.applicationDeadline) {
    return res.status(400).json({ success: false, message: 'Application deadline has passed.' });
  }

  // Eligibility checks
  if (job.cgpaCutoff && student.cgpa < job.cgpaCutoff) {
    return res.status(400).json({ success: false, message: `Minimum CGPA required: ${job.cgpaCutoff}` });
  }
  if (student.activeBacklogs > (job.activeBacklogsAllowed || 0)) {
    return res.status(400).json({ success: false, message: 'You have active backlogs that disqualify you for this role.' });
  }
  if (
    job.eligibleDepartments?.length &&
    !job.eligibleDepartments.includes('All') &&
    !job.eligibleDepartments.includes(student.department)
  ) {
    return res.status(400).json({ success: false, message: 'Your department is not eligible for this role.' });
  }

  const application = await Application.create({
    studentId: student._id,
    jobId,
    companyId: job.companyId,
    coverNote: coverNote || '',
    // Use custom resume if provided, else fall back to profile resume
    resumeUrl: customResumeUrl || student.resumeUrl,
    customResumeUsed: !!customResumeUrl,
    timeline:  [{ status: 'applied', note: 'Application submitted.' }],
  });

  res.status(201).json({ success: true, message: 'Application submitted successfully.', application });
};

// GET /api/applications/my   — student views their own applications
const getMyApplications = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });

  const { status } = req.query;
  const filter = { studentId: student._id };
  if (status) filter.status = status;

  const applications = await Application.find(filter)
    .populate('jobId',     'title jobType ctcMin ctcMax stipend location workMode applicationDeadline status')
    .populate('companyId', 'companyName industry logoUrl')
    .sort({ createdAt: -1 });

  res.json({ success: true, applications });
};

// GET /api/applications/my/:id   — single application detail with timeline
const getMyApplication = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  const application = await Application.findOne({ _id: req.params.id, studentId: student._id })
    .populate('jobId',     'title jobType ctcMin ctcMax stipend location workMode selectionProcess description')
    .populate('companyId', 'companyName industry logoUrl website');

  if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

  // Fetch interviews for this application
  const Interview = require('../models/Interview');
  const interviews = await Interview.find({ applicationId: application._id }).sort({ roundNumber: 1 });

  // Fetch offer if any
  const Offer = require('../models/Offer');
  const offer = await Offer.findOne({ applicationId: application._id });

  res.json({ success: true, application, interviews, offer });
};

// PUT /api/applications/my/:id/withdraw
const withdrawApplication = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  const application = await Application.findOne({ _id: req.params.id, studentId: student._id });

  if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });
  if (['selected', 'offered', 'rejected', 'withdrawn'].includes(application.status)) {
    return res.status(400).json({ success: false, message: `Cannot withdraw an application with status: ${application.status}` });
  }

  application.status = 'withdrawn';
  application.timeline.push({ status: 'withdrawn', note: 'Withdrawn by student.' });
  await application.save();

  res.json({ success: true, message: 'Application withdrawn.' });
};

module.exports = { applyToJob, getMyApplications, getMyApplication, withdrawApplication };
