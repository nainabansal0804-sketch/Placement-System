const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getMyOffers, acceptOffer, rejectOffer } = require('../controllers/offerController');
const { issueOffer, getOffers }                 = require('../controllers/hrOfferController');

const student = [protect, authorize('student')];

// GET /api/offers/my  — alias so frontend /offers/my works
router.get('/my',         ...student, getMyOffers);
router.get('/',           ...student, getMyOffers);   // keep for backwards compat
router.put('/:id/accept', ...student, acceptOffer);
router.put('/:id/reject', ...student, rejectOffer);

const hr = [protect, authorize('company_hr')];
router.post('/hr', ...hr, issueOffer);
router.get ('/hr', ...hr, getOffers);

module.exports = router;
