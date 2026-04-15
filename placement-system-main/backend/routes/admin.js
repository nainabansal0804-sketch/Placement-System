const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getUsers, createUser, toggleActive, resetPassword, deleteUser, getSystemStats,
} = require('../controllers/adminController');

const guard = [protect, authorize('admin')];

router.get ('/users',                    ...guard, getUsers);
router.post('/users',                    ...guard, createUser);
router.put ('/users/:id/toggle-active',  ...guard, toggleActive);
router.put ('/users/:id/reset-password', ...guard, resetPassword);
router.delete('/users/:id',              ...guard, deleteUser);
router.get ('/system-stats',             ...guard, getSystemStats);

module.exports = router;
