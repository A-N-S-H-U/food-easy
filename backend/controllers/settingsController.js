const Settings = require('../models/Settings');

// Get all settings
exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      // Create default settings
      settings = await Settings.create({
        restaurantName: 'TasteHub',
        address: '',
        phone: '',
        email: '',
        openingHours: {
          monday: { open: '09:00', close: '22:00', closed: false },
          tuesday: { open: '09:00', close: '22:00', closed: false },
          wednesday: { open: '09:00', close: '22:00', closed: false },
          thursday: { open: '09:00', close: '22:00', closed: false },
          friday: { open: '09:00', close: '23:00', closed: false },
          saturday: { open: '10:00', close: '23:00', closed: false },
          sunday: { open: '10:00', close: '21:00', closed: false }
        },
        deliverySettings: {
          enabled: true,
          freeDeliveryAbove: 500,
          deliveryCharge: 50,
          estimatedDeliveryTime: 45
        },
        orderSettings: {
          enablePreOrders: true,
          maxAdvanceDays: 7,
          minimumOrderAmount: 100,
          enableTakeaway: true
        },
        notifications: {
          enableEmail: false,
          enableSMS: false,
          orderConfirmation: true,
          statusUpdates: true
        },
        socialLinks: {
          facebook: '',
          instagram: '',
          twitter: ''
        }
      });
    }
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update settings
exports.updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = await Settings.create(req.body);
    } else {
      settings = await Settings.findByIdAndUpdate(
        settings._id,
        req.body,
        { new: true, runValidators: true }
      );
    }
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get public settings (for customers)
exports.getPublicSettings = async (req, res) => {
  try {
    const settings = await Settings.findOne().select(
      'restaurantName phone openingHours deliverySettings.orderSettings.minimumOrderAmount'
    );
    
    res.json(settings || {
      restaurantName: 'TasteHub',
      openingHours: {
        monday: { open: '09:00', close: '22:00', closed: false }
      },
      deliverySettings: {
        enabled: true,
        freeDeliveryAbove: 500,
        deliveryCharge: 50,
        estimatedDeliveryTime: 45
      },
      orderSettings: {
        minimumOrderAmount: 100,
        enableTakeaway: true
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
