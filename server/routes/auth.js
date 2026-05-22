const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, notificationPreferences } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Create new user
    const user = new User({
      name,
      email,
      password,
      phone,
      notificationPreferences: notificationPreferences || {}
    });
    
    await user.save();
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        notificationPreferences: user.notificationPreferences,
        whatsappSetup: user.whatsappSetup,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('🔍 Login attempt for email:', email);
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    console.log('✅ User found:', email);
    
    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log('❌ Password mismatch for:', email);
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    console.log('✅ Password match for:', email);
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    console.log('✅ Login successful for:', email);
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        notificationPreferences: user.notificationPreferences,
        whatsappSetup: user.whatsappSetup,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        notificationPreferences: req.user.notificationPreferences,
        whatsappSetup: req.user.whatsappSetup,
        timezone: req.user.timezone,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, phone, notificationPreferences, timezone } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (notificationPreferences) user.notificationPreferences = { ...user.notificationPreferences, ...notificationPreferences };
    if (timezone) user.timezone = timezone;
    
    await user.save();
    
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        notificationPreferences: user.notificationPreferences,
        whatsappSetup: user.whatsappSetup,
        timezone: user.timezone,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
});

// Complete WhatsApp setup
router.post('/complete-whatsapp-setup', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Mark WhatsApp setup as completed
    user.whatsappSetup.isCompleted = true;
    user.whatsappSetup.completedAt = new Date();
    
    await user.save();
    
    // Send welcome notifications
    const { sendEmailNotification, sendWhatsAppNotification } = require('../services/notificationService');
    
    // Send welcome email
    if (user.notificationPreferences.email && user.email) {
      const welcomeEmailHTML = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">🎉 Welcome to Birthday Reminder!</h2>
          <p>Hi ${user.name},</p>
          <p>Congratulations! Your WhatsApp setup is now complete and you're all set to receive birthday notifications.</p>
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>What's Next?</h3>
            <ul>
              <li>Add your friends and family contacts</li>
              <li>Set their birthdays and notification preferences</li>
              <li>Receive timely WhatsApp and email reminders</li>
            </ul>
          </div>
          <p>Start adding contacts now and never miss a birthday again!</p>
          <p>Best regards,<br>Birthday Reminder Team</p>
        </div>
      `;
      
      await sendEmailNotification(
        user.email,
        '🎉 Welcome to Birthday Reminder - Setup Complete!',
        `Hi ${user.name}, Welcome to Birthday Reminder! Your WhatsApp setup is complete. Start adding contacts and never miss a birthday again!`,
        welcomeEmailHTML
      );
    }
    
    // Send welcome WhatsApp message
    if (user.notificationPreferences.whatsapp && user.phone) {
      const welcomeMessage = `🎉 Welcome to Birthday Reminder, ${user.name}! 

Your WhatsApp notifications are now active. You'll receive birthday reminders right here.

Start adding your friends and family contacts to never miss a birthday again! 🎂`;
      
      await sendWhatsAppNotification(user.phone, welcomeMessage);
    }
    
    res.json({
      success: true,
      message: 'WhatsApp setup completed successfully!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        notificationPreferences: user.notificationPreferences,
        whatsappSetup: user.whatsappSetup,
        timezone: user.timezone,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Complete WhatsApp setup error:', error);
    res.status(500).json({ message: 'Server error during WhatsApp setup completion' });
  }
});

module.exports = router;
