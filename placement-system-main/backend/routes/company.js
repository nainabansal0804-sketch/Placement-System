const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploadImage }        = require('../config/upload');
const {
  getProfile, updateProfile, uploadLogo, getDashboardStats, getPublicProfile,
} = require('../controllers/companyController');

const guard = [protect, authorize('company_hr')];

router.get ('/profile',          ...guard, getProfile);
router.put ('/profile',          ...guard, updateProfile);
router.post('/logo',             ...guard, uploadImage.single('logo'), uploadLogo);
router.get ('/dashboard-stats',  ...guard, getDashboardStats);
router.get ('/public/:id',       protect,  getPublicProfile);   // accessible by students too

module.exports = router;
