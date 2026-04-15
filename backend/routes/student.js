const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploadResume }       = require('../config/upload');
const {
  getProfile, updateProfile, uploadResume: uploadResumeCtrl,
  deleteResume, getDashboardStats, getDoppelganger,
} = require('../controllers/studentController');

const guard = [protect, authorize('student')];

router.get ('/profile',        ...guard, getProfile);
router.put ('/profile',        ...guard, updateProfile);
router.post('/resume',         ...guard, uploadResume.single('resume'), uploadResumeCtrl);
router.delete('/resume',       ...guard, deleteResume);
router.get ('/dashboard-stats',...guard, getDashboardStats);
router.get ('/doppelganger',    ...guard, getDoppelganger);

module.exports = router;
