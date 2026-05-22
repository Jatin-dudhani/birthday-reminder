const express = require('express');
const Contact = require('../models/Contact');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all contacts for the authenticated user
router.get('/', auth, async (req, res) => {
  try {
    const contacts = await Contact.find({ 
      userId: req.user._id,
      isActive: true 
    }).sort({ name: 1 });
    
    res.json(contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Server error while fetching contacts' });
  }
});

// Get a specific contact
router.get('/:id', auth, async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    res.json(contact);
  } catch (error) {
    console.error('Get contact error:', error);
    res.status(500).json({ message: 'Server error while fetching contact' });
  }
});

// Create a new contact
router.post('/', auth, async (req, res) => {
  try {
    const { 
      name, 
      email, 
      phone, 
      birthDate, 
      relationship, 
      notes, 
      notificationMethods 
    } = req.body;
    
    const contact = new Contact({
      userId: req.user._id,
      name,
      email,
      phone,
      birthDate: new Date(birthDate),
      relationship,
      notes,
      notificationMethods: notificationMethods || {}
    });
    
    await contact.save();
    res.status(201).json(contact);
  } catch (error) {
    console.error('Create contact error:', error);
    res.status(500).json({ message: 'Server error while creating contact' });
  }
});

// Update a contact
router.put('/:id', auth, async (req, res) => {
  try {
    const { 
      name, 
      email, 
      phone, 
      birthDate, 
      relationship, 
      notes, 
      notificationMethods 
    } = req.body;
    
    const contact = await Contact.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    // Update fields
    if (name) contact.name = name;
    if (email) contact.email = email;
    if (phone) contact.phone = phone;
    if (birthDate) contact.birthDate = new Date(birthDate);
    if (relationship) contact.relationship = relationship;
    if (notes !== undefined) contact.notes = notes;
    if (notificationMethods) contact.notificationMethods = { ...contact.notificationMethods, ...notificationMethods };
    
    await contact.save();
    res.json(contact);
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ message: 'Server error while updating contact' });
  }
});

// Delete a contact (soft delete)
router.delete('/:id', auth, async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    contact.isActive = false;
    await contact.save();
    
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ message: 'Server error while deleting contact' });
  }
});

// Get upcoming birthdays
router.get('/birthdays/upcoming', auth, async (req, res) => {
  try {
    const today = new Date();
    const in3Days = new Date();
    in3Days.setDate(today.getDate() + 3);
    
    const contacts = await Contact.find({
      userId: req.user._id,
      isActive: true
    });
    
    const upcomingBirthdays = contacts.filter(contact => {
      const birthDate = new Date(contact.birthDate);
      
      // Check for birthdays today and in the next 3 days
      for (let i = 0; i <= 3; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() + i);
        
        if (checkDate.getMonth() === birthDate.getMonth() && 
            checkDate.getDate() === birthDate.getDate()) {
          contact.daysUntil = i;
          return true;
        }
      }
      
      return false;
    }).map(contact => {
      // Convert to plain object and ensure daysUntil is included
      const contactObj = contact.toObject();
      contactObj.daysUntil = contact.daysUntil;
      return contactObj;
    });
    
    // Sort by days until birthday
    upcomingBirthdays.sort((a, b) => a.daysUntil - b.daysUntil);
    
    res.json(upcomingBirthdays);
  } catch (error) {
    console.error('Get upcoming birthdays error:', error);
    res.status(500).json({ message: 'Server error while fetching upcoming birthdays' });
  }
});

// Test endpoint to manually trigger birthday check
router.post('/test-birthday-notifications', auth, async (req, res) => {
  try {
    const { checkBirthdays } = require('../services/cronJobs');
    console.log('🧪 Manual birthday check triggered by user:', req.user.email);
    
    await checkBirthdays();
    
    res.json({ 
      success: true, 
      message: 'Birthday check completed! Check your email and WhatsApp for any birthday notifications.' 
    });
  } catch (error) {
    console.error('Manual birthday check error:', error);
    res.status(500).json({ message: 'Error during birthday check' });
  }
});

module.exports = router;
