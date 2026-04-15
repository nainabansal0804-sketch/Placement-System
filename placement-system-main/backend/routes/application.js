const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  applyToJob, getMyApplications, getMyApplication, withdrawApplication,
} = require('../controllers/applicationController');
const {
  getApplications, getApplication, shortlistApplication, rejectApplication, selectApplication, getStudentFullProfile,
} = require('../controllers/hrApplicationController');

// Student routes
const student = [protect, authorize('student')];
router.post('/',               ...student, applyToJob);
router.get ('/my',             ...student, getMyApplications);
router.get ('/my/:id',         ...student, getMyApplication);
router.put ('/my/:id/withdraw',...student, withdrawApplication);

// HR routes
const hr = [protect, authorize('company_hr')];
router.get('/hr',                  ...hr, getApplications);
router.get('/hr/:id',              ...hr, getApplication);
router.put('/hr/:id/shortlist',    ...hr, shortlistApplication);
router.put('/hr/:id/reject',       ...hr, rejectApplication);
router.put('/hr/:id/select',       ...hr, selectApplication);
router.get('/hr/:id/student-profile',...hr, getStudentFullProfile);

module.exports = router;
