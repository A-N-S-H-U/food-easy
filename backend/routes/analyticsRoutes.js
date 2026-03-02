const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getAnalytics,
  getRevenueByCategory,
  getCustomerAnalytics,
  exportOrders
} = require('../controllers/analyticsController');

router.get('/', protect, getAnalytics);
router.get('/category', protect, getRevenueByCategory);
router.get('/customers', protect, getCustomerAnalytics);
router.get('/export', protect, exportOrders);

module.exports = router;
