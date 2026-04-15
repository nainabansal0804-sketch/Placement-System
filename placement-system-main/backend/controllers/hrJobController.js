const Job     = require('../models/Job');
const Company = require('../models/Company');

// Helper — get company for logged-in HR
const getCompany = async (userId) => Company.findOne({ userId });

// GET /api/jobs/hr/my
const getMyJobs = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company profile not found.' });

  const { status } = req.query;
  const filter = { companyId: company._id };
  if (status) filter.status = status;

  const jobs = await Job.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, jobs });
};

// POST /api/jobs/hr
const createJob = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
  if (company.registrationStatus !== 'approved') {
    return res.status(403).json({ success: false, message: 'Your company must be approved before posting jobs.' });
  }

  const job = await Job.create({ ...req.body, companyId: company._id });
  res.status(201).json({ success: true, message: 'Job created.', job });
};

// PUT /api/jobs/hr/:id
const updateJob = async (req, res) => {
  const company = await getCompany(req.user._id);
  const job = await Job.findOne({ _id: req.params.id, companyId: company._id });
  if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
  if (job.status === 'closed') return res.status(400).json({ success: false, message: 'Closed jobs cannot be edited.' });

  const allowed = [
    'title','description','responsibilities','skillsRequired','preferredSkills',
    'jobType','ctcMin','ctcMax','stipend','cgpaCutoff','eligibleDepartments',
    'eligibleBatches','activeBacklogsAllowed','location','workMode','bond',
    'numberOfOpenings','applicationDeadline','driveDate','selectionProcess',
  ];
  allowed.forEach(f => { if (req.body[f] !== undefined) job[f] = req.body[f]; });
  await job.save();
  res.json({ success: true, message: 'Job updated.', job });
};

// PUT /api/jobs/hr/:id/publish
const publishJob = async (req, res) => {
  const company = await getCompany(req.user._id);
  const job = await Job.findOne({ _id: req.params.id, companyId: company._id });
  if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
  if (job.status === 'closed') return res.status(400).json({ success: false, message: 'Cannot publish a closed job.' });

  job.status      = 'published';
  job.publishedAt = new Date();
  await job.save();
  res.json({ success: true, message: 'Job published.', job });
};

// PUT /api/jobs/hr/:id/close
const closeJob = async (req, res) => {
  const company = await getCompany(req.user._id);
  const job = await Job.findOne({ _id: req.params.id, companyId: company._id });
  if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

  job.status = 'closed';
  await job.save();
  res.json({ success: true, message: 'Job closed.', job });
};

// DELETE /api/jobs/hr/:id  — only drafts can be deleted
const deleteJob = async (req, res) => {
  const company = await getCompany(req.user._id);
  const job = await Job.findOne({ _id: req.params.id, companyId: company._id });
  if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
  if (job.status !== 'draft') return res.status(400).json({ success: false, message: 'Only draft jobs can be deleted.' });

  await job.deleteOne();
  res.json({ success: true, message: 'Draft deleted.' });
};

module.exports = { getMyJobs, createJob, updateJob, publishJob, closeJob, deleteJob };

// PUT /api/jobs/hr/:id/reactivate  — reopen a paused or closed job
const reactivateJob = async (req, res) => {
  const company = await getCompany(req.user._id);
  const job = await Job.findOne({ _id: req.params.id, companyId: company._id });
  if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
  if (job.status === 'published') return res.status(400).json({ success: false, message: 'Job is already published.' });

  job.status      = 'published';
  job.publishedAt = job.publishedAt || new Date();
  await job.save();
  res.json({ success: true, message: 'Job reactivated.', job });
};

module.exports.reactivateJob = reactivateJob;
