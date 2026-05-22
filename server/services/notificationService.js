const { Resend } = require('resend');
const twilio = require('twilio');

// Initialize Resend client (uses HTTPS API — works on Render free tier)
const resend = new Resend(process.env.RESEND_API_KEY);

// Initialize Twilio client
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Send email notification
const sendEmailNotification = async (to, subject, message, html = null) => {
  try {
    const fromAddress = process.env.RESEND_FROM_EMAIL || 'Birthday Reminder <onboarding@resend.dev>';

    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to,
      subject,
      text: message,
      html: html || `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; text-align: center;">🎉 Birthday Reminder</h2>
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="font-size: 16px; line-height: 1.5; color: #555;">${message}</p>
          </div>
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #888; font-size: 12px;">
              Sent by Birthday Reminder App<br>
              To manage your notifications, log in to your account.
            </p>
          </div>
        </div>
      `
    });

    if (error) throw new Error(error.message);

    console.log('Email sent successfully:', data.id);
    return { success: true, messageId: data.id, method: 'email' };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error: error.message, method: 'email' };
  }
};

// SMS functionality removed - WhatsApp only app

// Send WhatsApp notification
const sendWhatsAppNotification = async (to, message) => {
  try {
    // Ensure phone number is in international format
    const phoneNumber = to.startsWith('+') ? to : `+1${to.replace(/\D/g, '')}`;
    const whatsappNumber = `whatsapp:${phoneNumber}`;

    console.log('[WhatsApp] Attempting to send...');
    console.log('[WhatsApp]   From:', process.env.TWILIO_WHATSAPP_NUMBER);
    console.log('[WhatsApp]   To:  ', whatsappNumber);
    console.log('[WhatsApp]   Body:', message.substring(0, 60) + (message.length > 60 ? '...' : ''));

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: whatsappNumber
    });

    console.log('[WhatsApp] ✅ Sent successfully!');
    console.log('[WhatsApp]   SID:   ', result.sid);
    console.log('[WhatsApp]   Status:', result.status);

    return {
      success: true,
      messageId: result.sid,
      method: 'whatsapp'
    };
  } catch (error) {
    console.error('[WhatsApp] ❌ Sending failed!');
    console.error('[WhatsApp]   Error code   :', error.code);
    console.error('[WhatsApp]   Error message:', error.message);
    console.error('[WhatsApp]   More info    :', error.moreInfo || 'N/A');
    return {
      success: false,
      error: error.message,
      method: 'whatsapp'
    };
  }
};

// Generate birthday message
const generateBirthdayMessage = (contactName, isToday = true, userPhone = null) => {
  const baseMessage = isToday 
    ? `🎉 Happy Birthday to ${contactName}! 🎂 Don't forget to wish them a wonderful day!`
    : `📅 Reminder: ${contactName}'s birthday is in 3 days! 🎈 Time to plan something special!`;
    
  return baseMessage;
};

// Generate birthday email HTML
const generateBirthdayEmailHTML = (contactName, isToday = true, contact = null) => {
  const emoji = isToday ? '🎉' : '📅';
  const title = isToday ? 'Birthday Today!' : 'Upcoming Birthday';
  const message = isToday 
    ? `It's ${contactName}'s birthday today! 🎂`
    : `${contactName}'s birthday is coming up in 3 days! 🎈`;
    
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px;">${emoji} ${title}</h1>
      </div>
      
      <div style="padding: 30px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #333; font-size: 24px; margin-bottom: 15px;">${contactName}</h2>
          <p style="font-size: 18px; color: #666; margin: 0;">${message}</p>
        </div>
        
        ${contact && contact.email ? `
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Contact Information:</h3>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${contact.email}</p>
            ${contact.phone ? `<p style="margin: 5px 0;"><strong>Phone:</strong> ${contact.phone}</p>` : ''}
            ${contact.relationship ? `<p style="margin: 5px 0;"><strong>Relationship:</strong> ${contact.relationship}</p>` : ''}
          </div>
        ` : ''}
        
        <div style="text-align: center; margin-top: 30px;">
          <div style="display: inline-block; padding: 15px 30px; background-color: #667eea; color: white; border-radius: 25px; text-decoration: none; font-weight: bold;">
            ${isToday ? '🎂 Wish them Happy Birthday!' : '📝 Start Planning!'}
          </div>
        </div>
      </div>
      
      <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #dee2e6;">
        <p style="color: #6c757d; font-size: 12px; margin: 0;">
          Sent by Birthday Reminder App<br>
          To manage your notifications, log in to your account.
        </p>
      </div>
    </div>
  `;
};

module.exports = {
  sendEmailNotification,
  sendWhatsAppNotification,  // SMS removed - WhatsApp only
  generateBirthdayMessage,
  generateBirthdayEmailHTML
};
