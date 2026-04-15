const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getMyInterviews }    = require('../controllers/interviewController');
const {
  scheduleInterview, getInterviews, markResult, updateInterview,
} = require('../controllers/hrInterviewController');

router.get('/my', protect, authorize('student'),    getMyInterviews);

const hr = [protect, authorize('company_hr')];
router.post('/',           ...hr, scheduleInterview);
router.get ('/hr',         ...hr, getInterviews);
router.put ('/hr/:id',     ...hr, updateInterview);
router.put ('/hr/:id/result',...hr, markResult);

module.exports = router;
