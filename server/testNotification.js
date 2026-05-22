/**
 * Test script — clears today's notification records for a contact,
 * sets their birthday to today, fires notifications directly, then restores.
 * Run with: node testNotification.js "<Contact Name>"
 */
const mongoose = require('mongoose');
require('dotenv').config();

const Contact = require('./models/Contact');
const Notification = require('./models/Notification');
const User = require('./models/User');
const { sendBirthdayNotifications } = require('./services/cronJobs');

const contactName = process.argv[2];
if (!contactName) {
  console.error('Usage: node testNotification.js "<Contact Name>"');
  process.exit(1);
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const contact = await Contact.findOne({ name: new RegExp(contactName, 'i') });
  if (!contact) {
    console.error(`Contact "${contactName}" not found`);
    process.exit(1);
  }

  const user = await User.findById(contact.userId);
  if (!user) {
    console.error('User not found for this contact');
    process.exit(1);
  }

  console.log(`User: ${user.name} | Email: ${user.email} | Phone: ${user.phone || 'NOT SET'}`);
  console.log(`Notification prefs:`, user.notificationPreferences);

  // Ensure phone number is set
  const expectedPhone = '+918930033025';
  if (user.phone !== expectedPhone) {
    user.phone = expectedPhone;
    await user.save();
    console.log(`✅ Updated user phone to ${expectedPhone}`);
  }

  // Delete today's notification records for this contact to allow re-sending
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const todayEnd   = new Date(); todayEnd.setHours(23, 59, 59, 999);
  const deleted = await Notification.deleteMany({
    contactId: contact._id,
    scheduledFor: { $gte: todayStart, $lte: todayEnd }
  });
  console.log(`🗑️  Cleared ${deleted.deletedCount} existing notification record(s) for today`);

  // Temporarily set birthday to today
  const originalDate = contact.birthDate;
  const today = new Date();
  contact.birthDate = new Date(2000, today.getMonth(), today.getDate());
  await contact.save();
  console.log(`📅 Set ${contact.name}'s birthday to today`);

  // Fire the notification directly
  console.log('📤 Sending notifications now...');
  await sendBirthdayNotifications(user, contact, 'today');
  console.log('✅ Done — check your WhatsApp (+918930033025) and email!');

  // Restore original date
  contact.birthDate = originalDate;
  await contact.save();
  console.log(`🔁 Restored ${contact.name}'s birthday to ${originalDate.toDateString()}`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
