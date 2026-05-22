const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  birthDate: {
    type: Date,
    required: true
  },
  relationship: {
    type: String,
    enum: ['family', 'friend', 'colleague', 'other'],
    default: 'friend'
  },
  notes: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notificationMethods: {
    email: {
      type: Boolean,
      default: true
    },
    whatsapp: {
      type: Boolean,
      default: true  // Default to WhatsApp enabled since it's the main feature
    }
    // SMS removed - WhatsApp only app
  }
}, {
  timestamps: true
});

// Index for efficient birthday queries
contactSchema.index({ userId: 1, birthDate: 1 });

// Virtual for age calculation
contactSchema.virtual('age').get(function() {
  const today = new Date();
  const birthDate = new Date(this.birthDate);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Method to check if birthday is today
contactSchema.methods.isBirthdayToday = function() {
  const today = new Date();
  const birthDate = new Date(this.birthDate);
  
  return today.getMonth() === birthDate.getMonth() && 
         today.getDate() === birthDate.getDate();
};

// Method to check if birthday is in X days
contactSchema.methods.isBirthdayInDays = function(days) {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + days);
  
  const birthDate = new Date(this.birthDate);
  
  return targetDate.getMonth() === birthDate.getMonth() && 
         targetDate.getDate() === birthDate.getDate();
};

module.exports = mongoose.model('Contact', contactSchema);
