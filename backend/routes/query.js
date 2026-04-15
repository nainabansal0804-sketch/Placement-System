const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { createQuery, getJobQueries, getMyQueries, answerQuery, getHRQueries } = require('../controllers/queryController');

router.post('/',           protect, authorize('student'),    createQuery);
router.get('/job/:jobId',  protect,                          getJobQueries);
router.get('/my',          protect, authorize('student'),    getMyQueries);
router.get('/hr',          protect, authorize('company_hr'), getHRQueries);
router.put('/:id/answer',  protect, authorize('company_hr'), answerQuery);

module.exports = router;
