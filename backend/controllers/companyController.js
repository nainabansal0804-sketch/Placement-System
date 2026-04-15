const Company  = require('../models/Company');
const Job      = require('../models/Job');
const Application = require('../models/Application');
const { cloudinary } = require('../config/upload');

// GET /api/companies/profile
const getProfile = async (req, res) => {
  const company = await Company.findOne({ userId: req.user._id })
    .populate('userId', 'name email createdAt');
  if (!company) return res.status(404).json({ success: false, message: 'Company profile not found.' });
  res.json({ success: true, company });
};

// PUT /api/companies/profile
const updateProfile = async (req, res) => {
  const allowed = [
    'companyName', 'industry', 'website', 'description',
    'hrName', 'hrPhone', 'hrDesignation',
    'headquartersCity', 'headquartersCountry', 'officeLocations',
    'totalEmployees', 'foundedYear', 'linkedinUrl', 'glassdoorUrl',
  ];
  const updates = {};
  allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const company = await Company.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  res.json({ success: true, message: 'Profile updated.', company });
};

// POST /api/companies/logo
const uploadLogo = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });
  const company = await Company.findOne({ userId: req.user._id });
  if (company.logoPublicId) {
    await cloudinary.uploader.destroy(company.logoPublicId).catch(() => {});
  }
  company.logoUrl      = req.file.path;
  company.logoPublicId = req.file.filename;
  await company.save();
  res.json({ success: true, message: 'Logo uploaded.', logoUrl: company.logoUrl });
};

// GET /api/companies/dashboard-stats
const getDashboardStats = async (req, res) => {
  const company = await Company.findOne({ userId: req.user._id });
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });

  const [totalJobs, activeJobs, totalApps, pendingApps, shortlisted, selected] = await Promise.all([
    Job.countDocuments({ companyId: company._id }),
    Job.countDocuments({ companyId: company._id, status: 'published' }),
    Application.countDocuments({ companyId: company._id }),
    Application.countDocuments({ companyId: company._id, status: 'applied' }),
    Application.countDocuments({ companyId: company._id, status: 'shortlisted' }),
    Application.countDocuments({ companyId: company._id, status: { $in: ['selected', 'offered'] } }),
  ]);

  res.json({
    success: true,
    stats: { totalJobs, activeJobs, totalApps, pendingApps, shortlisted, selected },
    company,
  });
};

// GET /api/companies/public/:id  — public company profile for students
const getPublicProfile = async (req, res) => {
  const company = await Company.findById(req.params.id)
    .select('-logoPublicId -suspendedBy -suspensionReason');
  if (!company || company.isSuspended) {
    return res.status(404).json({ success: false, message: 'Company not found.' });
  }
  const jobs = await Job.find({ companyId: company._id, status: 'published' })
    .select('title jobType ctcMin ctcMax stipend location workMode applicationDeadline');
  res.json({ success: true, company, jobs });
};

module.exports = { getProfile, updateProfile, uploadLogo, getDashboardStats, getPublicProfile };
