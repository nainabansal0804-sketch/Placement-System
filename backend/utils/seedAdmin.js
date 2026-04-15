// Run once: node utils/seedAdmin.js
// Creates the default admin account if it doesn't already exist.
require('dotenv').config();
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User     = require('../models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log('Admin already exists:', existing.email);
    process.exit(0);
  }

  const admin = await User.create({
    name:     'Admin',
    email:    'admin@college.edu',
    password: 'Admin@123',
    role:     'admin',
  });

  console.log('Admin created:', admin.email);
  console.log('Default password: Admin@123  — change this immediately after first login.');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
