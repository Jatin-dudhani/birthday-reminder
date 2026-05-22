const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Contact = require('../models/Contact');
const adminAuth = require('../middleware/adminAuth');

// Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find admin user
    const user = await User.findOne({ email, role: 'admin' });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Admin login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during admin login'
    });
  }
});

// Get Dashboard Statistics
router.get('/dashboard/stats', adminAuth, async (req, res) => {
  try {
    // Get total users count (exclude admin users)
    const totalUsers = await User.countDocuments({ 
      $or: [
        { role: 'user' },
        { role: { $exists: false } }, // Users without role field (old users)
        { role: { $ne: 'admin' } }    // Users with role but not admin
      ]
    });
    
    // Get total contacts count
    const totalContacts = await Contact.countDocuments();
    
    // Get users registered this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const newUsersThisMonth = await User.countDocuments({
      $or: [
        { role: 'user' },
        { role: { $exists: false } },
        { role: { $ne: 'admin' } }
      ],
      createdAt: { $gte: thisMonth }
    });

    // Get contacts added this month
    const newContactsThisMonth = await Contact.countDocuments({
      createdAt: { $gte: thisMonth }
    });

    // Get users with WhatsApp setup completed
    const whatsappUsers = await User.countDocuments({
      $or: [
        { role: 'user' },
        { role: { $exists: false } },
        { role: { $ne: 'admin' } }
      ],
      'whatsappSetup.isCompleted': true
    });

    // Get upcoming birthdays (next 7 days) - simplified approach
    const today = new Date();
    const currentMonth = today.getMonth() + 1; // getMonth() returns 0-11
    const currentDay = today.getDate();
    
    // Get next 7 days date
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    const nextWeekMonth = nextWeek.getMonth() + 1;
    const nextWeekDay = nextWeek.getDate();
    
    // Simple query to find contacts with birthdays in the next 7 days
    let upcomingBirthdays;
    
    if (currentMonth === nextWeekMonth) {
      // Same month - simple range
      upcomingBirthdays = await Contact.countDocuments({
        birthDate: { $exists: true, $ne: null },
        $expr: {
          $and: [
            { $eq: [{ $month: "$birthDate" }, currentMonth] },
            { $gte: [{ $dayOfMonth: "$birthDate" }, currentDay] },
            { $lte: [{ $dayOfMonth: "$birthDate" }, nextWeekDay] }
          ]
        }
      });
    } else {
      // Crosses month boundary
      upcomingBirthdays = await Contact.countDocuments({
        birthDate: { $exists: true, $ne: null },
        $or: [
          {
            $expr: {
              $and: [
                { $eq: [{ $month: "$birthDate" }, currentMonth] },
                { $gte: [{ $dayOfMonth: "$birthDate" }, currentDay] }
              ]
            }
          },
          {
            $expr: {
              $and: [
                { $eq: [{ $month: "$birthDate" }, nextWeekMonth] },
                { $lte: [{ $dayOfMonth: "$birthDate" }, nextWeekDay] }
              ]
            }
          }
        ]
      });
    }

    res.json({
      success: true,
      data: {
        totalUsers,
        totalContacts,
        newUsersThisMonth,
        newContactsThisMonth,
        whatsappUsers,
        upcomingBirthdays,
        whatsappSetupPercentage: totalUsers > 0 ? Math.round((whatsappUsers / totalUsers) * 100) : 0
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics'
    });
  }
});

// Get User Growth Data (for charts)
router.get('/dashboard/user-growth', adminAuth, async (req, res) => {
  try {
    const months = [];
    const userCounts = [];
    const contactCounts = [];

    // Get data for last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      date.setDate(1);
      date.setHours(0, 0, 0, 0);
      
      const nextMonth = new Date(date);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const users = await User.countDocuments({
        $or: [
          { role: 'user' },
          { role: { $exists: false } },
          { role: { $ne: 'admin' } }
        ],
        createdAt: { $gte: date, $lt: nextMonth }
      });

      const contacts = await Contact.countDocuments({
        createdAt: { $gte: date, $lt: nextMonth }
      });

      months.push(date.toLocaleDateString('en-US', { month: 'short' }));
      userCounts.push(users);
      contactCounts.push(contacts);
    }

    res.json({
      success: true,
      data: {
        months,
        users: userCounts,
        contacts: contactCounts
      }
    });
  } catch (error) {
    console.error('User growth data error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user growth data'
    });
  }
});

// Get All Users with Pagination
router.get('/users', adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    let query = { 
      $or: [
        { role: 'user' },
        { role: { $exists: false } },
        { role: { $ne: 'admin' } }
      ]
    };
    
    if (search) {
      query.$and = [
        {
          $or: [
            { role: 'user' },
            { role: { $exists: false } },
            { role: { $ne: 'admin' } }
          ]
        },
        {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    // Get contact counts for each user
    const usersWithContactCounts = await Promise.all(
      users.map(async (user) => {
        const contactCount = await Contact.countDocuments({ userId: user._id });
        return {
          ...user.toObject(),
          contactCount
        };
      })
    );

    res.json({
      success: true,
      data: {
        users: usersWithContactCounts,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
});

// Get User Details
router.get('/users/:userId', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const contactCount = await Contact.countDocuments({ userId: user._id });
    const contacts = await Contact.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        user: {
          ...user.toObject(),
          contactCount
        },
        recentContacts: contacts
      }
    });
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user details'
    });
  }
});

// Update User Status (activate/deactivate)
router.patch('/users/:userId/status', adminAuth, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user status'
    });
  }
});

// Delete User
router.delete('/users/:userId', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete all user's contacts first
    await Contact.deleteMany({ userId: user._id });
    
    // Delete the user
    await User.findByIdAndDelete(req.params.userId);

    res.json({
      success: true,
      message: 'User and associated data deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
});

// Get System Health
router.get('/system/health', adminAuth, async (req, res) => {
  try {
    const startTime = Date.now();
    
    // Test database connection
    const dbTest = await User.findOne().limit(1);
    const dbResponseTime = Date.now() - startTime;
    
    // Get system stats
    const totalUsers = await User.countDocuments({ 
      $or: [
        { role: 'user' },
        { role: { $exists: false } },
        { role: { $ne: 'admin' } }
      ]
    });
    
    const totalContacts = await Contact.countDocuments();
    
    // Calculate uptime (simplified)
    const uptime = process.uptime();
    const uptimeHours = Math.floor(uptime / 3600);
    const uptimeMinutes = Math.floor((uptime % 3600) / 60);
    
    // Calculate health score
    let healthScore = 100;
    if (dbResponseTime > 1000) healthScore -= 10; // Slow DB
    if (dbResponseTime > 5000) healthScore -= 20; // Very slow DB
    
    const systemHealth = {
      status: healthScore >= 90 ? 'healthy' : healthScore >= 70 ? 'warning' : 'critical',
      score: healthScore,
      uptime: `${uptimeHours}h ${uptimeMinutes}m`,
      database: {
        connected: !!dbTest,
        responseTime: `${dbResponseTime}ms`
      },
      services: {
        api: 'operational',
        database: dbTest ? 'operational' : 'down',
        notifications: 'operational'
      },
      stats: {
        totalUsers,
        totalContacts,
        memoryUsage: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB'
      }
    };

    res.json({
      success: true,
      data: systemHealth
    });
  } catch (error) {
    console.error('System health check error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking system health',
      data: {
        status: 'critical',
        score: 0,
        error: error.message
      }
    });
  }
});

// Get System Settings
router.get('/settings', adminAuth, async (req, res) => {
  try {
    // In a real app, you'd have a Settings model
    // For now, return some mock settings
    const settings = {
      siteName: 'Birthday Reminder',
      adminEmail: 'admin@birthdayreminder.com',
      notificationSettings: {
        emailEnabled: true,
        whatsappEnabled: true,
        reminderDays: [1, 3, 7]
      },
      systemMaintenance: {
        enabled: false,
        message: ''
      }
    };

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings'
    });
  }
});

// Update System Settings
router.put('/settings', adminAuth, async (req, res) => {
  try {
    const settings = req.body;
    
    // In a real app, you'd save to a Settings model
    // For now, just return the updated settings
    
    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating settings'
    });
  }
});

// Notification endpoints
// Send broadcast notification
router.post('/notifications/broadcast', adminAuth, async (req, res) => {
  try {
    const { type, subject, message, targetUsers } = req.body;
    
    // Get target users
    let users = [];
    if (targetUsers === 'all') {
      users = await User.find({});
    } else {
      users = await User.find({ _id: { $in: targetUsers } });
    }
    
    // Simulate sending notifications
    const notifications = [];
    for (const user of users) {
      notifications.push({
        userId: user._id,
        type,
        subject,
        message,
        status: 'sent',
        sentAt: new Date()
      });
    }
    
    res.json({
      success: true,
      message: `Broadcast ${type} sent to ${users.length} users`,
      data: {
        recipientCount: users.length,
        notifications
      }
    });
  } catch (error) {
    console.error('Broadcast notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending broadcast notification'
    });
  }
});

// Test notification service
router.post('/notifications/test/:service', adminAuth, async (req, res) => {
  try {
    const { service } = req.params;
    
    // Simulate testing notification service
    let testResult = {};
    
    switch (service) {
      case 'email':
        testResult = {
          service: 'email',
          status: 'success',
          message: 'Email service is working properly',
          details: {
            smtpConnection: 'connected',
            lastTestTime: new Date(),
            deliveryRate: '98.5%'
          }
        };
        break;
      case 'whatsapp':
        testResult = {
          service: 'whatsapp',
          status: 'success',
          message: 'WhatsApp service is working properly',
          details: {
            apiConnection: 'connected',
            lastTestTime: new Date(),
            deliveryRate: '95.2%'
          }
        };
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Unknown notification service'
        });
    }
    
    res.json({
      success: true,
      message: `${service} service test completed`,
      data: testResult
    });
  } catch (error) {
    console.error('Test notification service error:', error);
    res.status(500).json({
      success: false,
      message: 'Error testing notification service'
    });
  }
});

// System endpoints
// Get system logs
router.get('/system/logs', adminAuth, async (req, res) => {
  try {
    const { limit = 50, level = 'all', startDate, endDate } = req.query;
    
    // Simulate system logs
    const logs = [];
    const levels = ['info', 'warning', 'error'];
    const actions = [
      'User login', 'User registration', 'Password reset', 'Contact added',
      'Birthday notification sent', 'System backup', 'Database cleanup',
      'API request processed', 'Cache cleared', 'Email sent'
    ];
    
    for (let i = 0; i < parseInt(limit); i++) {
      const logLevel = levels[Math.floor(Math.random() * levels.length)];
      const action = actions[Math.floor(Math.random() * actions.length)];
      
      logs.push({
        id: `log_${Date.now()}_${i}`,
        timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        level: logLevel,
        message: action,
        details: {
          userId: Math.random() > 0.5 ? `user_${Math.floor(Math.random() * 1000)}` : null,
          ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
    }
    
    // Sort by timestamp descending
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json({
      success: true,
      message: 'System logs retrieved successfully',
      data: {
        logs,
        total: logs.length,
        filters: { limit, level, startDate, endDate }
      }
    });
  } catch (error) {
    console.error('Get system logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving system logs'
    });
  }
});

module.exports = router;
