const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Admin = require('./models/Admin');

mongoose.connect('mongodb://localhost:27017/vendorfood')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    const adminExists = await Admin.findOne({ username: 'admin' });
    if (adminExists) {
      console.log('Admin already exists');
      process.exit();
    }
    
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await Admin.create({
      username: 'admin',
      password: hashedPassword
    });
    
    console.log('Admin created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    process.exit();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
