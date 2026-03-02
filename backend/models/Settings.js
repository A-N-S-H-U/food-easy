const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  restaurantName: {
    type: String,
    default: 'My Restaurant'
  },
  openingTime: {
    type: String,
    default: '09:00'
  },
  closingTime: {
    type: String,
    default: '22:00'
  },
  isOpen: {
    type: Boolean,
    default: true
  },
  dailyResetTime: {
    type: String,
    default: '00:00'
  },
  acceptOrders: {
    type: Boolean,
    default: true
  },
  minimumOrderAmount: {
    type: Number,
    default: 0
  },
  taxPercentage: {
    type: Number,
    default: 0
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

settingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Settings', settingsSchema);
