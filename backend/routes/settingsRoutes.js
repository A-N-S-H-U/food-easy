const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getSettings,
  updateSettings,
  getPublicSettings
} = require('../controllers/settingsController');

router.get('/', protect, getSettings);
router.put('/', protect, updateSettings);
router.get('/public', getPublicSettings);

module.exports = router;
