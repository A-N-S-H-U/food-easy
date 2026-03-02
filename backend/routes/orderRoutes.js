const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getTodayOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  getOrderStats
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllOrders);
router.get('/today', getTodayOrders);
router.get('/stats', protect, getOrderStats);
router.post('/', createOrder);
router.put('/:id', protect, updateOrderStatus);
router.delete('/:id', protect, deleteOrder);

module.exports = router;
