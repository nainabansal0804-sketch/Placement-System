const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { createReport, createAndSubmit, getMyReports, updateReport, submitReport } = require('../controllers/placementReportController');

const hr = [protect, authorize('company_hr')];

router.post('/',              ...hr, createReport);      // save draft
router.post('/submit',        ...hr, createAndSubmit);   // create + submit in one shot
router.get ('/hr',            ...hr, getMyReports);
router.put ('/hr/:id',        ...hr, updateReport);
router.put ('/hr/:id/submit', ...hr, submitReport);

module.exports = router;
