const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('./models/User');

async function createAdminUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@birthdayreminder.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      
      // Update to admin role if not already
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('Updated existing user to admin role');
      }
      
      process.exit(0);
    }

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@birthdayreminder.com',
      password: 'admin123', // This will be hashed by the pre-save middleware
      role: 'admin',
      notificationPreferences: {
        email: true,
        whatsapp: false
      },
      whatsappSetup: {
        isCompleted: false
      }
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
    console.log('Email: admin@birthdayreminder.com');
    console.log('Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
