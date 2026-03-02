const Order = require('../models/Order');
const Settings = require('../models/Settings');

const resetDaily = async () => {
  try {
    console.log('Running daily reset...');
    
    // Update settings to accept orders
    const settings = await Settings.findOne();
    if (settings) {
      settings.acceptOrders = true;
      await settings.save();
    }
    
    console.log('Daily reset completed');
  } catch (error) {
    console.error('Error in daily reset:', error);
  }
};

// Run daily reset at midnight
const scheduleDailyReset = () => {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setDate(midnight.getDate() + 1);
  midnight.setHours(0, 0, 0, 0);
  
  const msUntilMidnight = midnight - now;
  
  setTimeout(() => {
    resetDaily();
    setInterval(resetDaily, 24 * 60 * 60 * 1000); // Run every 24 hours
  }, msUntilMidnight);
  
  console.log(`Daily reset scheduled in ${msUntilMidnight / 1000 / 60} minutes`);
};

module.exports = { resetDaily, scheduleDailyReset };
