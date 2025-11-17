const express = require('express');
const router = express.Router();
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');

router.get('/', auth, role('admin'), (req, res) => {
  res.json({ message: `Welcome to admin dashboard, ${req.user.name}` });
});

module.exports = router;
