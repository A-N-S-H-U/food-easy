const express = require('express');
const router = express.Router();
const { login, createAdmin } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', login);
router.post('/register', createAdmin);
router.get('/admin', protect, (req, res) => {
  res.json(req.admin);
});

module.exports = router;
