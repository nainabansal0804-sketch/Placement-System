const User          = require('../models/User');
const Student       = require('../models/Student');
const Company       = require('../models/Company');
const generateToken = require('../utils/generateToken');

// ─── Register ────────────────────────────────────────────────────────────────
// POST /api/auth/register
// Body differs by role:
//   student     → name, email, password, rollNumber, department, batch
//   company_hr  → name, email, password, companyName, industry
//   coordinator → name, email, password            (created by admin only)
//   admin       → seeded directly, not via this route

const register = async (req, res) => {
  const { name, email, password, role, ...rest } = req.body;

  // Coordinators and admins are not self-registered
  if (role === 'admin') {
    return res.status(403).json({ success: false, message: 'Admin accounts cannot be self-registered.' });
  }
  if (role === 'coordinator') {
    return res.status(403).json({ success: false, message: 'Coordinator accounts are created by the admin.' });
  }

  const allowedRoles = ['student', 'company_hr'];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role.' });
  }

  // Create base User
  const user = await User.create({ name, email, password, role });

  // Create role-specific profile
  if (role === 'student') {
    const { rollNumber, department, batch } = rest;
    if (!rollNumber || !department || !batch) {
      await User.findByIdAndDelete(user._id);
      return res.status(400).json({ success: false, message: 'rollNumber, department, and batch are required for students.' });
    }
    await Student.create({ userId: user._id, rollNumber, department, batch });
  }

  if (role === 'company_hr') {
    const { companyName, industry } = rest;
    if (!companyName || !industry) {
      await User.findByIdAndDelete(user._id);
      return res.status(400).json({ success: false, message: 'companyName and industry are required for company HR.' });
    }
    await Company.create({ userId: user._id, companyName, industry });
  }

  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    token,
    user: {
      _id:   user._id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    },
  });
};

// ─── Login ───────────────────────────────────────────────────────────────────
// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact the admin.' });
  }

  // For students: also check suspension
  if (user.role === 'student') {
    const student = await Student.findOne({ userId: user._id });
    if (student?.isSuspended) {
      return res.status(403).json({
        success: false,
        message: `Your account is suspended. Reason: ${student.suspensionReason || 'Contact placement coordinator.'}`,
      });
    }
  }

  // For company HR: check company suspension
  if (user.role === 'company_hr') {
    const company = await Company.findOne({ userId: user._id });
    if (company?.isSuspended) {
      return res.status(403).json({
        success: false,
        message: `Your company account is suspended. Reason: ${company.suspensionReason || 'Contact placement coordinator.'}`,
      });
    }
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);

  res.json({
    success: true,
    message: 'Login successful.',
    token,
    user: {
      _id:   user._id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    },
  });
};

// ─── Get current user ────────────────────────────────────────────────────────
// GET /api/auth/me   (protected)
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);

  let profile = null;

  if (user.role === 'student') {
    profile = await Student.findOne({ userId: user._id });
  } else if (user.role === 'company_hr') {
    profile = await Company.findOne({ userId: user._id });
  }

  res.json({
    success: true,
    user: {
      _id:       user._id,
      name:      user.name,
      email:     user.email,
      role:      user.role,
      isActive:  user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    },
    profile,
  });
};

// ─── Change password ─────────────────────────────────────────────────────────
// PUT /api/auth/change-password   (protected)
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Both current and new passwords are required.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
  }

  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password changed successfully.' });
};

module.exports = { register, login, getMe, changePassword };
