const cron = require("node-cron");
const https = require("https");
const http = require("http");
const User = require("../models/User");
const Contact = require("../models/Contact");
const Notification = require("../models/Notification");
const {
  sendEmailNotification,
  sendWhatsAppNotification, // SMS removed - WhatsApp only
  generateBirthdayMessage,
  generateBirthdayEmailHTML,
} = require("./notificationService");

// Function to check and send birthday notifications
const checkBirthdays = async () => {
  try {
    console.log("Starting birthday check...");

    const today = new Date();
    const in3Days = new Date();
    in3Days.setDate(today.getDate() + 3);

    // Get all active users
    const users = await User.find({});

    for (const user of users) {
      // Get user's contacts
      const contacts = await Contact.find({
        userId: user._id,
        isActive: true,
      });

      for (const contact of contacts) {
        const birthDate = new Date(contact.birthDate);

        // Check for today's birthday
        if (
          today.getMonth() === birthDate.getMonth() &&
          today.getDate() === birthDate.getDate()
        ) {
          await sendBirthdayNotifications(user, contact, "today");
        }

        // Check for birthday in 3 days
        if (
          in3Days.getMonth() === birthDate.getMonth() &&
          in3Days.getDate() === birthDate.getDate()
        ) {
          await sendBirthdayNotifications(user, contact, "advance");
        }
      }
    }

    console.log("Birthday check completed");
  } catch (error) {
    console.error("Error in birthday check:", error);
  }
};

// Function to send birthday notifications
const sendBirthdayNotifications = async (user, contact, type) => {
  try {
    const isToday = type === "today";
    const scheduledFor = new Date();

    // Check if notification already sent today for this contact and type
    const existingNotification = await Notification.findOne({
      userId: user._id,
      contactId: contact._id,
      type,
      scheduledFor: {
        $gte: new Date(
          scheduledFor.getFullYear(),
          scheduledFor.getMonth(),
          scheduledFor.getDate(),
        ),
        $lt: new Date(
          scheduledFor.getFullYear(),
          scheduledFor.getMonth(),
          scheduledFor.getDate() + 1,
        ),
      },
    });

    if (existingNotification) {
      console.log(`Notification already sent for ${contact.name} (${type})`);
      return;
    }

    // Send email notification
    if (
      user.notificationPreferences.email &&
      contact.notificationMethods.email &&
      user.email
    ) {
      const message = generateBirthdayMessage(contact.name, isToday);
      const htmlMessage = generateBirthdayEmailHTML(
        contact.name,
        isToday,
        contact,
      );
      const subject = isToday
        ? `🎉 Birthday Today: ${contact.name}!`
        : `📅 Upcoming Birthday: ${contact.name} (3 days)`;

      const emailResult = await sendEmailNotification(
        user.email,
        subject,
        message,
        htmlMessage,
      );

      // Save notification record
      await saveNotificationRecord(
        user._id,
        contact._id,
        type,
        "email",
        emailResult,
        message,
        scheduledFor,
      );
    }

    // SMS functionality removed - WhatsApp only app

    // Send WhatsApp notification
    if (
      user.notificationPreferences.whatsapp &&
      contact.notificationMethods.whatsapp &&
      user.phone
    ) {
      const message = generateBirthdayMessage(contact.name, isToday);
      const whatsappResult = await sendWhatsAppNotification(
        user.phone,
        message,
      );

      // Save notification record
      await saveNotificationRecord(
        user._id,
        contact._id,
        type,
        "whatsapp",
        whatsappResult,
        message,
        scheduledFor,
      );
    }

    console.log(
      `Birthday notifications sent for ${contact.name} (${type}) to user ${user.email}`,
    );
  } catch (error) {
    console.error(
      `Error sending birthday notifications for ${contact.name}:`,
      error,
    );
  }
};

// Function to save notification record
const saveNotificationRecord = async (
  userId,
  contactId,
  type,
  method,
  result,
  message,
  scheduledFor,
) => {
  try {
    const notification = new Notification({
      userId,
      contactId,
      type,
      method,
      status: result.success ? "sent" : "failed",
      message,
      scheduledFor,
      sentAt: result.success ? new Date() : null,
      error: result.success ? null : result.error,
    });

    await notification.save();
  } catch (error) {
    console.error("Error saving notification record:", error);
  }
};

// Schedule the cron job to run daily at 9:00 AM
cron.schedule(
  "0 9 * * *",
  () => {
    console.log("Running scheduled birthday check at 9:00 AM");
    checkBirthdays();
  },
  {
    timezone: "UTC",
  },
);

// Also run a check every hour during the day (9 AM to 9 PM) to catch any missed notifications
cron.schedule(
  "0 9-21 * * *",
  () => {
    console.log("Running hourly birthday check");
    checkBirthdays();
  },
  {
    timezone: "UTC",
  },
);

// Run initial check when server starts (for testing)
setTimeout(() => {
  console.log("Running initial birthday check on server start");
  checkBirthdays();
}, 5000);

// ─── Keep-Alive Ping (prevents Render free tier from sleeping) ───────────────
// Pings this server's /api/health endpoint every 14 minutes.
const BACKEND_URL = process.env.RENDER_BACKEND_URL;

if (BACKEND_URL) {
  cron.schedule("*/14 * * * *", () => {
    const url = `${BACKEND_URL}/api/health`;
    const client = url.startsWith("https") ? https : http;
    client
      .get(url, (res) => {
        console.log(`[Keep-Alive] Pinged ${url} — status: ${res.statusCode}`);
      })
      .on("error", (err) => {
        console.error("[Keep-Alive] Ping failed:", err.message);
      });
  });
  console.log(`Keep-alive ping scheduled for ${BACKEND_URL}`);
} else {
  console.log(
    "RENDER_BACKEND_URL not set — keep-alive ping disabled (add it for Render deployment)",
  );
}
// ─────────────────────────────────────────────────────────────────────────────

console.log("Birthday reminder cron jobs scheduled");

module.exports = {
  checkBirthdays,
  sendBirthdayNotifications,
};
