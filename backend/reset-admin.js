const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Admin = require('./models/Admin');

mongoose.connect('mongodb://localhost:27017/vendor-food-ordering')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Delete existing admin
    await Admin.deleteOne({ username: 'admin' });
    console.log('Old admin deleted');
    
    // Create new admin
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await Admin.create({
      username: 'admin',
      password: hashedPassword
    });
    
    console.log('Admin recreated successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    
    // Verify the password works
    const admin = await Admin.findOne({ username: 'admin' });
    const isValid = await bcrypt.compare('admin123', admin.password);
    console.log('Password verification:', isValid ? 'SUCCESS' : 'FAILED');
    
    process.exit();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
