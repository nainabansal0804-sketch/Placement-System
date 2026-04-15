const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getJobs, getJob }    = require('../controllers/jobController');
const {
  getMyJobs, createJob, updateJob, publishJob, closeJob, deleteJob, reactivateJob,
} = require('../controllers/hrJobController');

// Student / public job routes
router.get('/',    protect, getJobs);
router.get('/:id', protect, getJob);

// HR-only job management
const hr = [protect, authorize('company_hr')];
router.get   ('/hr/my',         ...hr, getMyJobs);
router.post  ('/hr',            ...hr, createJob);
router.put   ('/hr/:id',        ...hr, updateJob);
router.put   ('/hr/:id/publish',...hr, publishJob);
router.put   ('/hr/:id/close',  ...hr, closeJob);
router.delete('/hr/:id',        ...hr, deleteJob);
router.put   ('/hr/:id/reactivate',...hr, reactivateJob);

module.exports = router;
