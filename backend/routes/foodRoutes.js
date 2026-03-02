const express = require('express');
const router = express.Router();
const {
  getAllFoodItems,
  addFoodItem,
  updateFoodItem,
  deleteFoodItem,
  toggleAvailability
} = require('../controllers/foodController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllFoodItems);
router.post('/', protect, addFoodItem);
router.put('/:id', protect, updateFoodItem);
router.delete('/:id', protect, deleteFoodItem);
router.patch('/:id/toggle', protect, toggleAvailability);

module.exports = router;
