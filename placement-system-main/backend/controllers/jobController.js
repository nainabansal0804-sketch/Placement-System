const Job     = require('../models/Job');
const Student = require('../models/Student');
const Application = require('../models/Application');

// GET /api/jobs  — list all published jobs (with eligibility flag for student)
const getJobs = async (req, res) => {
  const { search, department, jobType, page = 1, limit = 12 } = req.query;

  // Include published jobs AND closed jobs from suspended companies (show greyed)
  const filter = { status: { $in: ['published'] } };
  if (jobType) filter.jobType = jobType;
  if (search)  filter.$text = { $search: search };

  const jobs = await Job.find(filter)
    .populate('companyId', 'companyName industry logoUrl headquartersCity isVerified isSuspended registrationStatus')
    .sort({ publishedAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Job.countDocuments(filter);

  // If student, compute eligibility for each job
  let studentProfile = null;
  if (req.user?.role === 'student') {
    studentProfile = await Student.findOne({ userId: req.user._id });
  }

  const jobsWithMeta = jobs.map(job => {
    const j = job.toObject();
    // Grey out jobs from suspended companies — they stay visible but not applicable
    j.companySuspended = !!(job.companyId?.isSuspended);
    if (studentProfile) {
      j.isEligible = j.companySuspended ? false : checkEligibility(studentProfile, job);
      j.hasApplied = false; // filled below
    }
    return j;
  });

  // Batch-check which jobs the student has already applied to
  if (studentProfile) {
    const jobIds = jobs.map(j => j._id);
    const applied = await Application.find({ studentId: studentProfile._id, jobId: { $in: jobIds } }).select('jobId');
    const appliedSet = new Set(applied.map(a => a.jobId.toString()));
    jobsWithMeta.forEach(j => { j.hasApplied = appliedSet.has(j._id.toString()); });
  }

  res.json({ success: true, jobs: jobsWithMeta, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// GET /api/jobs/:id
const getJob = async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('companyId', 'companyName industry logoUrl website description headquartersCity isVerified hrName');

  if (!job || job.status === 'draft') {
    return res.status(404).json({ success: false, message: 'Job not found.' });
  }

  let isEligible = null, hasApplied = false, application = null;

  if (req.user?.role === 'student') {
    const student = await Student.findOne({ userId: req.user._id });
    isEligible = checkEligibility(student, job);
    const app = await Application.findOne({ studentId: student._id, jobId: job._id });
    hasApplied = !!app;
    application = app;
  }

  res.json({ success: true, job, isEligible, hasApplied, application });
};

// Helper — check if a student meets a job's eligibility criteria
const checkEligibility = (student, job) => {
  if (!student) return false;
  if (student.isSuspended) return false;
  if (student.placementStatus === 'placed') return false;
  if (job.cgpaCutoff && student.cgpa < job.cgpaCutoff) return false;
  if (job.activeBacklogsAllowed !== undefined && student.activeBacklogs > job.activeBacklogsAllowed) return false;
  if (
    job.eligibleDepartments?.length &&
    !job.eligibleDepartments.includes('All') &&
    !job.eligibleDepartments.includes(student.department)
  ) return false;
  if (job.eligibleBatches?.length && !job.eligibleBatches.includes(String(student.batch))) return false;
  return true;
};

module.exports = { getJobs, getJob };
