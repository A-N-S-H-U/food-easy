const FoodItem = require('../models/FoodItem');

// Get all food items
exports.getAllFoodItems = async (req, res) => {
  try {
    const foodItems = await FoodItem.find({ isAvailable: true });
    res.json(foodItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add new food item
exports.addFoodItem = async (req, res) => {
  try {
    const { name, description, price, category, image, isAvailable } = req.body;
    
    const foodItem = await FoodItem.create({
      name,
      description,
      price,
      category,
      image,
      isAvailable: isAvailable !== false
    });
    
    res.status(201).json(foodItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update food item
exports.updateFoodItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const foodItem = await FoodItem.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );
    
    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    
    res.json(foodItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete food item
exports.deleteFoodItem = async (req, res) => {
  try {
    const { id } = req.params;
    
    const foodItem = await FoodItem.findByIdAndDelete(id);
    
    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    
    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Toggle food item availability
exports.toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    
    const foodItem = await FoodItem.findById(id);
    
    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    
    foodItem.isAvailable = !foodItem.isAvailable;
    await foodItem.save();
    
    res.json(foodItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
