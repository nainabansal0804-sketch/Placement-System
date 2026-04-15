const Student         = require('../models/Student');
const Company         = require('../models/Company');
const Application     = require('../models/Application');
const Job             = require('../models/Job');
const PlacementReport = require('../models/PlacementReport');
const PlacementUpdate = require('../models/PlacementUpdate');
const User            = require('../models/User');
const { sendMail, companyApprovalEmail } = require('../utils/emailUtils');

// ── Students ──────────────────────────────────────────────────────────────────
const getStudents = async (req, res) => {
  const { search, department, placementStatus, isSuspended, page = 1, limit = 20 } = req.query;
  const userFilter = {};
  if (search) userFilter.$or = [
    { name:  { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];
  let userIds;
  if (search) {
    const users = await User.find({ ...userFilter, role: 'student' }).select('_id');
    userIds = users.map(u => u._id);
  }
  const filter = {};
  if (userIds)         filter.userId          = { $in: userIds };
  if (department)      filter.department       = department;
  if (placementStatus) filter.placementStatus  = placementStatus;
  if (isSuspended !== undefined) filter.isSuspended = isSuspended === 'true';

  const total    = await Student.countDocuments(filter);
  const students = await Student.find(filter)
    .populate('userId', 'name email createdAt lastLogin')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  res.json({ success: true, students, total, page: Number(page), pages: Math.ceil(total / limit) });
};

const getStudentReport = async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('userId', 'name email createdAt')
    .populate('placedAt', 'companyName');
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  const [applications, interviews, offers] = await Promise.all([
    Application.find({ studentId: student._id })
      .populate('jobId',     'title jobType ctcMin ctcMax')
      .populate('companyId', 'companyName logoUrl')
      .sort({ createdAt: -1 }),
    require('../models/Interview').find({ studentId: student._id })
      .populate('companyId', 'companyName').sort({ scheduledAt: -1 }),
    require('../models/Offer').find({ studentId: student._id })
      .populate('companyId', 'companyName').sort({ issuedAt: -1 }),
  ]);

  const stats = {
    totalApplications: applications.length,
    shortlisted:  applications.filter(a => ['shortlisted','in_interview','selected','offered'].includes(a.status)).length,
    rejected:     applications.filter(a => a.status === 'rejected').length,
    selected:     applications.filter(a => ['selected','offered'].includes(a.status)).length,
    offers:       offers.length,
    offersAccepted: offers.filter(o => o.status === 'accepted').length,
  };
  res.json({ success: true, student, applications, interviews, offers, stats });
};

const suspendStudent = async (req, res) => {
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ success: false, message: 'Suspension reason is required.' });
  const student = await Student.findById(req.params.id);
  if (!student)           return res.status(404).json({ success: false, message: 'Student not found.' });
  if (student.isSuspended) return res.status(400).json({ success: false, message: 'Student is already suspended.' });
  student.isSuspended = true; student.suspensionReason = reason; student.suspendedBy = req.user._id;
  await student.save();
  await User.findByIdAndUpdate(student.userId, { isActive: false });
  res.json({ success: true, message: 'Student suspended.', student });
};

const unsuspendStudent = async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student)            return res.status(404).json({ success: false, message: 'Student not found.' });
  if (!student.isSuspended) return res.status(400).json({ success: false, message: 'Student is not suspended.' });
  student.isSuspended = false; student.suspensionReason = null; student.suspendedBy = null;
  await student.save();
  await User.findByIdAndUpdate(student.userId, { isActive: true });
  res.json({ success: true, message: 'Student unsuspended.', student });
};

// ── Companies ─────────────────────────────────────────────────────────────────
const getCompanies = async (req, res) => {
  const { search, registrationStatus, isSuspended, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (search)             filter.companyName       = { $regex: search, $options: 'i' };
  if (registrationStatus) filter.registrationStatus = registrationStatus;
  if (isSuspended !== undefined) filter.isSuspended = isSuspended === 'true';
  const total     = await Company.countDocuments(filter);
  const companies = await Company.find(filter)
    .populate('userId', 'name email createdAt')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  res.json({ success: true, companies, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// GET full company profile for coordinator review
const getCompanyFull = async (req, res) => {
  const company = await Company.findById(req.params.id)
    .populate('userId', 'name email createdAt lastLogin');
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
  const jobs = await Job.find({ companyId: company._id }).sort({ createdAt: -1 });
  const reports = await PlacementReport.find({ companyId: company._id })
    .populate('jobId', 'title').sort({ createdAt: -1 });
  res.json({ success: true, company, jobs, reports });
};

const approveCompany = async (req, res) => {
  const { note } = req.body;
  const company = await Company.findById(req.params.id).populate('userId', 'name email');
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
  company.registrationStatus = 'approved';
  company.isVerified         = true;
  company.registrationNote   = note || 'Approved by coordinator.';
  await company.save();

  // Send email notification to HR
  await sendMail(companyApprovalEmail({
    companyName: company.companyName,
    hrName:      company.hrName || company.userId?.name,
    hrEmail:     company.userId?.email,
    collegeName: process.env.COLLEGE_NAME || 'IIMT College of Engineering',
  }));

  res.json({ success: true, message: 'Company approved. Email notification sent.', company });
};

const rejectCompany = async (req, res) => {
  const { note } = req.body;
  if (!note) return res.status(400).json({ success: false, message: 'Rejection reason is required.' });
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
  company.registrationStatus = 'rejected';
  company.registrationNote   = note;
  await company.save();
  res.json({ success: true, message: 'Company registration rejected.', company });
};

const suspendCompany = async (req, res) => {
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ success: false, message: 'Suspension reason is required.' });
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
  company.isSuspended = true; company.suspensionReason = reason; company.suspendedBy = req.user._id;
  await company.save();
  await User.findByIdAndUpdate(company.userId, { isActive: false });
  // Pause all published jobs
  await Job.updateMany({ companyId: company._id, status: 'published' }, { status: 'paused' });
  res.json({ success: true, message: 'Company suspended and jobs paused.', company });
};

const unsuspendCompany = async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
  company.isSuspended = false; company.suspensionReason = null; company.suspendedBy = null;
  await company.save();
  await User.findByIdAndUpdate(company.userId, { isActive: true });
  // Restore paused jobs to published
  await Job.updateMany({ companyId: company._id, status: 'paused' }, { status: 'published' });
  res.json({ success: true, message: 'Company unsuspended and jobs restored.', company });
};

const getCompanyJobs = async (req, res) => {
  const jobs = await Job.find({ companyId: req.params.id }).sort({ createdAt: -1 });
  res.json({ success: true, jobs });
};

// ── Overview ──────────────────────────────────────────────────────────────────
const getOverview = async (req, res) => {
  const [
    totalStudents, placedStudents, suspendedStudents,
    totalCompanies, pendingCompanies, approvedCompanies,
    totalApplications, totalOffers, acceptedOffers,
    recentReports,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ placementStatus: 'placed' }),
    Student.countDocuments({ isSuspended: true }),
    Company.countDocuments(),
    Company.countDocuments({ registrationStatus: 'pending' }),
    Company.countDocuments({ registrationStatus: 'approved' }),
    Application.countDocuments(),
    require('../models/Offer').countDocuments(),
    require('../models/Offer').countDocuments({ status: 'accepted' }),
    PlacementReport.find({ status: 'submitted' })
      .populate('companyId', 'companyName logoUrl')
      .sort({ publishedAt: -1 }).limit(5),
  ]);

  const placementRate = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(1) : 0;
  res.json({
    success: true,
    stats: { totalStudents, placedStudents, suspendedStudents, totalCompanies, pendingCompanies, approvedCompanies, totalApplications, totalOffers, acceptedOffers, placementRate },
    recentReports,
  });
};

// ── Reports ───────────────────────────────────────────────────────────────────
const getReports = async (req, res) => {
  const reports = await PlacementReport.find()
    .populate('companyId', 'companyName logoUrl industry website hrName hrPhone')
    .populate('jobId', 'title')
    .populate('submittedBy', 'name')
    .sort({ publishedAt: -1 });
  res.json({ success: true, reports });
};

// GET full report with company profile embedded
const getReportFull = async (req, res) => {
  const report = await PlacementReport.findById(req.params.id)
    .populate({
      path: 'companyId',
      populate: { path: 'userId', select: 'name email createdAt' },
    })
    .populate('jobId')
    .populate('submittedBy', 'name email');
  if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
  res.json({ success: true, report });
};

const acknowledgeReport = async (req, res) => {
  const report = await PlacementReport.findById(req.params.id);
  if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
  report.status     = 'acknowledged';
  report.reviewedBy = req.user._id;
  await report.save();
  res.json({ success: true, message: 'Report acknowledged.', report });
};

// POST /api/coordinator/placement-updates — publish a public placement update
const publishPlacementUpdate = async (req, res) => {
  const { reportId, message } = req.body;
  const report = await PlacementReport.findById(reportId).populate('companyId');
  if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
  if (report.status !== 'acknowledged') return res.status(400).json({ success: false, message: 'Acknowledge the report before publishing an update.' });

  const company = report.companyId;
  const update  = await PlacementUpdate.create({
    reportId,
    companyId:   company._id,
    publishedBy: req.user._id,
    companyName: company.companyName,
    logoUrl:     company.logoUrl || null,
    driveDate:   report.driveDate,
    totalHired:  report.totalHired,
    highestCtc:  report.highestCtc,
    averageCtc:  report.averageCtc,
    lowestCtc:   report.lowestCtc,
    rolesOffered:(report.rolesAndPackages || []).map(r => r.role).filter(Boolean),
    message:     message || null,
  });
  res.status(201).json({ success: true, message: 'Placement update published to all users.', update });
};

// GET /api/coordinator/placement-updates  — for coordinator list
// GET /api/public/placement-updates        — for all users (handled in coordinator routes too)
const getPlacementUpdates = async (req, res) => {
  const updates = await PlacementUpdate.find()
    .populate('publishedBy', 'name')
    .sort({ publishedAt: -1 });
  res.json({ success: true, updates });
};

// ── Contact coordinator (from HR) ─────────────────────────────────────────────
const Query = require('../models/Query');

const contactCoordinator = async (req, res) => {
  const { subject, message } = req.body;
  if (!subject || !message) return res.status(400).json({ success: false, message: 'Subject and message are required.' });

  // Find all coordinator users and send email
  const coordinators = await User.find({ role: 'coordinator', isActive: true }).select('name email');
  if (!coordinators.length) return res.status(404).json({ success: false, message: 'No coordinators found.' });

  const Company = require('../models/Company');
  const company = await Company.findOne({ userId: req.user._id });

  let sent = 0;
  for (const coord of coordinators) {
    const ok = await sendMail({
      to:      coord.email,
      subject: `[HR Query] ${subject} — ${company?.companyName || req.user.name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">
          <div style="background:#0F172A;padding:20px 28px;">
            <div style="font-size:18px;color:#F5FF00;font-style:italic;">Placement Connect</div>
          </div>
          <div style="padding:28px;background:#fff;">
            <p style="color:#334155;"><strong>From:</strong> ${company?.companyName || req.user.name} (${req.user.email})</p>
            <p style="color:#334155;"><strong>Subject:</strong> ${subject}</p>
            <hr style="border:none;border-top:1px solid #E2E8F0;margin:16px 0;">
            <p style="color:#334155;line-height:1.7;">${message.replace(/\n/g, '<br>')}</p>
          </div>
          <div style="padding:14px 28px;border-top:1px solid #E2E8F0;font-size:11px;color:#94A3B8;text-align:center;">
            Placement Connect · ${process.env.COLLEGE_NAME || 'IIMT College of Engineering'}
          </div>
        </div>`,
    });
    if (ok) sent++;
  }

  res.json({ success: true, message: sent > 0 ? `Message sent to ${sent} coordinator(s).` : 'Message queued (email not configured on server).' });
};

module.exports = {
  getStudents, getStudentReport, suspendStudent, unsuspendStudent,
  getCompanies, getCompanyFull, approveCompany, rejectCompany,
  suspendCompany, unsuspendCompany, getCompanyJobs,
  getOverview, getReports, getReportFull, acknowledgeReport,
  publishPlacementUpdate, getPlacementUpdates,
  contactCoordinator,
};
