const express = require('express');
const router = express.Router();
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');

// User dashboard - accessible by user and admin
router.get('/user', auth, role('user', 'admin'), (req, res) => {
  res.json({ message: `Welcome to user dashboard, ${req.user.name}` });
});

// Admin dashboard - accessible by admin only
router.get('/admin', auth, role('admin'), (req, res) => {
  res.json({ message: `Welcome to admin dashboard, ${req.user.name}` });
});

module.exports = router;
