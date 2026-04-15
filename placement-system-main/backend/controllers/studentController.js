const { computeBadge } = require('../utils/badgeUtils');
const Student   = require('../models/Student');
const User      = require('../models/User');
const { cloudinary } = require('../config/upload');

// GET /api/students/profile
const getProfile = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id })
    .populate('userId', 'name email createdAt lastLogin');
  if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });
  res.json({ success: true, student });
};

// PUT /api/students/profile
const updateProfile = async (req, res) => {
  const allowed = [
    'phone', 'gender', 'dateOfBirth', 'address',
    'cgpa', 'tenthPercent', 'twelthPercent', 'activeBacklogs', 'totalBacklogs',
    'linkedinUrl', 'githubUrl', 'portfolioUrl',
    'skills', 'certifications', 'projects',
    'dsScore', 'isMentorOptIn',
  ];
  const updates = {};
  allowed.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });

  // Compute badge based on latest values merged with existing
  const existing = await Student.findOne({ userId: req.user._id });
  const merged = { ...existing.toObject(), ...updates };
  const { badge, badgeScore } = computeBadge({
    cgpa:    merged.cgpa    || 0,
    dsScore: merged.dsScore || 0,
    skills:  merged.skills  || [],
  });
  updates.badge      = badge;
  updates.badgeScore = badgeScore;

  const student = await Student.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('userId', 'name email');

  res.json({ success: true, message: 'Profile updated.', student });
};

// POST /api/students/resume   (multipart/form-data, field: resume)
const uploadResume = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });

  const student = await Student.findOne({ userId: req.user._id });

  // Delete old resume from Cloudinary
  if (student.resumePublicId) {
    await cloudinary.uploader.destroy(student.resumePublicId, { resource_type: 'raw' }).catch(() => {});
  }

  student.resumeUrl      = req.file.path;
  student.resumePublicId = req.file.filename;
  await student.save();

  res.json({ success: true, message: 'Resume uploaded successfully.', resumeUrl: student.resumeUrl });
};

// DELETE /api/students/resume
const deleteResume = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student.resumePublicId) return res.status(400).json({ success: false, message: 'No resume on file.' });

  await cloudinary.uploader.destroy(student.resumePublicId, { resource_type: 'raw' }).catch(() => {});
  student.resumeUrl      = null;
  student.resumePublicId = null;
  await student.save();

  res.json({ success: true, message: 'Resume deleted.' });
};

// GET /api/students/dashboard-stats
const getDashboardStats = async (req, res) => {
  const Application = require('../models/Application');
  const Interview   = require('../models/Interview');
  const Offer       = require('../models/Offer');

  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  const [totalApplied, shortlisted, rejected, selected, interviews, offers] = await Promise.all([
    Application.countDocuments({ studentId: student._id }),
    Application.countDocuments({ studentId: student._id, status: 'shortlisted' }),
    Application.countDocuments({ studentId: student._id, status: 'rejected' }),
    Application.countDocuments({ studentId: student._id, status: { $in: ['selected', 'offered'] } }),
    Interview.countDocuments({ studentId: student._id, result: 'pending', scheduledAt: { $gte: new Date() } }),
    Offer.countDocuments({ studentId: student._id, status: 'pending' }),
  ]);

  res.json({
    success: true,
    stats: { totalApplied, shortlisted, rejected, selected, upcomingInterviews: interviews, pendingOffers: offers },
    student,
  });
};


// GET /api/students/doppelganger
// Improved ML: only unplaced students, only triggered when they have an interview.
// Mentor pool = placed students at the SAME company as the interview.
// Fallback = any placed mentor if same-company pool is empty.
const getDoppelganger = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).populate('userId','name');
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

  // Only available to UNPLACED students
  if (student.placementStatus === 'placed') {
    return res.json({ success: true, doppelganger: null, reason: 'You are already placed — congratulations!' });
  }

  // Check if student has an interview call (in_interview or shortlisted minimum)
  const Application = require('../models/Application');
  const Interview   = require('../models/Interview');

  const activeApp = await Application.findOne({
    studentId: student._id,
    status: { $in: ['shortlisted', 'in_interview', 'selected'] },
  }).sort({ updatedAt: -1 });

  if (!activeApp) {
    return res.json({ success: true, doppelganger: null, reason: 'Doppelgänger unlocks when you receive a shortlist or interview call.' });
  }

  // Find the company of the most recent interview
  const latestInterview = await Interview.findOne({
    studentId: student._id,
    result: { $in: ['pending', 'passed'] },
  }).sort({ scheduledAt: -1 });

  const interviewCompanyId = latestInterview?.companyId || activeApp.companyId;

  // PRIORITY 1: Placed mentors at the SAME company
  let candidates = await Student.find({
    _id:          { $ne: student._id },
    linkedinUrl:  { $exists: true, $nin: [null, ''] },
    placementStatus: 'placed',
    placedAt:     interviewCompanyId,   // same company!
    isMentorOptIn: { $ne: false },
  }).populate('userId', 'name').limit(50);

  const sameCompany = candidates.length > 0;

  // PRIORITY 2: Fallback — any placed mentor with LinkedIn (wider pool)
  if (!candidates.length) {
    candidates = await Student.find({
      _id:         { $ne: student._id },
      linkedinUrl: { $exists: true, $nin: [null, ''] },
      $or: [{ placementStatus: 'placed' }, { isMentorOptIn: true }],
    }).populate('userId', 'name').limit(200);
  }

  if (!candidates.length) {
    return res.json({ success: true, doppelganger: null, reason: 'No mentors available yet.' });
  }

  // ML matching — cosine similarity
  const MLMatcher = require('../utils/mlMatcher');
  const matcher   = new MLMatcher(candidates);
  const results   = matcher.match(student, 3);

  if (!results.length) {
    return res.json({ success: true, doppelganger: null, reason: 'No close match found.' });
  }

  const best = results[0];
  const c    = best.candidate;

  // Get the company name for context if same-company match
  let placedAtCompany = null;
  if (sameCompany) {
    const Company = require('../models/Company');
    const comp = await Company.findById(interviewCompanyId);
    placedAtCompany = comp?.companyName || null;
  }

  const doppelganger = {
    initials:      c.userId?.name?.split(' ').map(w => w[0]).join('').toUpperCase() || '??',
    cgpa:          c.cgpa,
    dsScore:       c.dsScore,
    badge:         c.badge,
    badgeScore:    c.badgeScore,
    skills:        c.skills,
    department:    c.department,
    batch:         c.batch,
    linkedinUrl:   c.linkedinUrl,
    placedStatus:  c.placementStatus,
    sameCompany,
    placedAtCompany,
    matchScore:    Math.round(best.score * 100),
    skillSim:      Math.round(best.skillSim * 100),
    sharedSkills:  best.sharedSkills,
    skillOverlap:  best.skillOverlap,
    alternates: results.slice(1).map(r => ({
      initials:    r.candidate.userId?.name?.split(' ').map(w => w[0]).join('').toUpperCase() || '??',
      cgpa:        r.candidate.cgpa,
      badge:       r.candidate.badge,
      skills:      r.candidate.skills?.slice(0, 4),
      linkedinUrl: r.candidate.linkedinUrl,
      matchScore:  Math.round(r.score * 100),
      sharedSkills:r.sharedSkills,
    })),
  };

  res.json({ success: true, doppelganger });
};

module.exports = { getProfile, updateProfile, uploadResume, deleteResume, getDashboardStats, getDoppelganger };