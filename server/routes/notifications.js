const express = require('express');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');
const { sendEmailNotification, sendWhatsAppNotification } = require('../services/notificationService');  // SMS removed

const router = express.Router();

// Get notification history
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, method } = req.query;
    
    const filter = { userId: req.user._id };
    if (status) filter.status = status;
    if (method) filter.method = method;
    
    const notifications = await Notification.find(filter)
      .populate('contactId', 'name birthDate')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Notification.countDocuments(filter);
    
    res.json({
      notifications,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error while fetching notifications' });
  }
});

// Send test notification
router.post('/test', auth, async (req, res) => {
  try {
    const { method, message } = req.body;
    
    if (!['email', 'whatsapp'].includes(method)) {  // SMS removed
      return res.status(400).json({ message: 'Invalid notification method. Use email or whatsapp only.' });
    }
    
    const testMessage = message || `Test notification from Birthday Reminder App sent at ${new Date().toLocaleString()}`;
    
    let result;
    
    switch (method) {
      case 'email':
        if (!req.user.email) {
          return res.status(400).json({ message: 'Email not configured for user' });
        }
        result = await sendEmailNotification(
          req.user.email,
          'Test Notification - Birthday Reminder',
          testMessage
        );
        break;
        
      // SMS functionality removed - WhatsApp only app
        
      case 'whatsapp':
        if (!req.user.phone) {
          return res.status(400).json({ message: 'Phone number not configured for user' });
        }
        result = await sendWhatsAppNotification(req.user.phone, testMessage);
        break;
    }
    
    if (result.success) {
      res.json({ 
        message: `Test ${method} notification sent successfully`,
        details: result
      });
    } else {
      res.status(500).json({ 
        message: `Failed to send test ${method} notification`,
        error: result.error 
      });
    }
  } catch (error) {
    console.error('Send test notification error:', error);
    res.status(500).json({ message: 'Server error while sending test notification' });
  }
});

// Get notification statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await Notification.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: {
            method: '$method',
            status: '$status'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.method',
          statuses: {
            $push: {
              status: '$_id.status',
              count: '$count'
            }
          },
          total: { $sum: '$count' }
        }
      }
    ]);
    
    const totalNotifications = await Notification.countDocuments({ userId: req.user._id });
    const recentNotifications = await Notification.countDocuments({
      userId: req.user._id,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
    });
    
    res.json({
      totalNotifications,
      recentNotifications,
      byMethod: stats
    });
  } catch (error) {
    console.error('Get notification stats error:', error);
    res.status(500).json({ message: 'Server error while fetching notification statistics' });
  }
});

module.exports = router;
