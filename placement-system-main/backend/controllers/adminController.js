const User    = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');

// GET /api/admin/users?role=&search=
const getUsers = async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role)   filter.role = role;
  if (search) filter.$or = [
    { name:  { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, users, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// POST /api/admin/users  — create coordinator account (only path for coordinator creation)
const createUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!['coordinator', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'This endpoint is for creating coordinator/admin accounts only.' });
  }

  const user = await User.create({ name, email, password, role });
  res.status(201).json({
    success: true,
    message: `${role} account created.`,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
  });
};

// PUT /api/admin/users/:id/toggle-active  — activate / deactivate
const toggleActive = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot deactivate admin accounts.' });

  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, message: `Account ${user.isActive ? 'activated' : 'deactivated'}.`, user });
};

// PUT /api/admin/users/:id/reset-password
const resetPassword = async (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password reset successfully.' });
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
  if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete admin accounts.' });

  // Cascade: delete associated profile
  if (user.role === 'student')    await Student.findOneAndDelete({ userId: user._id });
  if (user.role === 'company_hr') await Company.findOneAndDelete({ userId: user._id });

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted.' });
};

// GET /api/admin/system-stats
const getSystemStats = async (req, res) => {
  const Application = require('../models/Application');
  const Job         = require('../models/Job');

  const [
    totalUsers, students, companies, coordinators,
    totalJobs, publishedJobs,
    totalApplications,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'company_hr' }),
    User.countDocuments({ role: 'coordinator' }),
    Job.countDocuments(),
    Job.countDocuments({ status: 'published' }),
    Application.countDocuments(),
  ]);

  res.json({
    success: true,
    stats: { totalUsers, students, companies, coordinators, totalJobs, publishedJobs, totalApplications },
  });
};

module.exports = { getUsers, createUser, toggleActive, resetPassword, deleteUser, getSystemStats };
