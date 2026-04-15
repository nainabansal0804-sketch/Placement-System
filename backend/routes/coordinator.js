const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStudents, getStudentReport, suspendStudent, unsuspendStudent,
  getCompanies, getCompanyFull, approveCompany, rejectCompany,
  suspendCompany, unsuspendCompany, getCompanyJobs,
  getOverview, getReports, getReportFull, acknowledgeReport,
  publishPlacementUpdate, getPlacementUpdates,
  contactCoordinator,
} = require('../controllers/coordinatorController');

const guard   = [protect, authorize('coordinator', 'admin')];
const hrGuard = [protect, authorize('company_hr')];

// Overview
router.get('/overview',                     ...guard, getOverview);

// Students
router.get ('/students',                    ...guard, getStudents);
router.get ('/students/:id/report',         ...guard, getStudentReport);
router.put ('/students/:id/suspend',        ...guard, suspendStudent);
router.put ('/students/:id/unsuspend',      ...guard, unsuspendStudent);

// Companies
router.get ('/companies',                   ...guard, getCompanies);
router.get ('/companies/:id/full',          ...guard, getCompanyFull);
router.put ('/companies/:id/approve',       ...guard, approveCompany);
router.put ('/companies/:id/reject',        ...guard, rejectCompany);
router.put ('/companies/:id/suspend',       ...guard, suspendCompany);
router.put ('/companies/:id/unsuspend',     ...guard, unsuspendCompany);
router.get ('/companies/:id/jobs',          ...guard, getCompanyJobs);

// Reports
router.get ('/reports',                     ...guard, getReports);
router.get ('/reports/:id/full',            ...guard, getReportFull);
router.put ('/reports/:id/acknowledge',     ...guard, acknowledgeReport);

// Placement updates (public feed)
router.post('/placement-updates',           ...guard, publishPlacementUpdate);
router.get ('/placement-updates',           protect,  getPlacementUpdates); // all roles

// HR contact coordinator
router.post('/contact',                     ...hrGuard, contactCoordinator);

module.exports = router;
