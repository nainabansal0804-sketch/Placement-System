const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// Attach logged-in user to req.user
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorised. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }
    if (!req.user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated.' });
    }

    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

// Role guard — usage: authorize('admin', 'coordinator')
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. Allowed roles: ${roles.join(', ')}.`,
    });
  }
  next();
};

module.exports = { protect, authorize };
