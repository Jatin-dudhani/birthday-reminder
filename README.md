# Birthday Reminder App

A MERN stack application that reminds you of upcoming birthdays via WhatsApp, Email, and SMS.

## Features

- Add and manage birthday contacts
- Automatic reminders for today's birthdays and 3 days in advance
- Multiple notification channels: WhatsApp, Email, SMS
- Responsive web interface
- Deployed on Render.com

## Setup Instructions

### Prerequisites
- Node.js 18.x
- MongoDB Atlas account (free)
- Twilio account for SMS and WhatsApp
- Email service (Gmail recommended)

### Environment Variables
Create a `.env` file in the server directory:

```
NODE_ENV=production
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key

# Email Configuration (Gmail)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### Installation

1. Clone the repository
2. Install all dependencies: `npm run install:all`
3. Set up environment: `cp server/.env.example server/.env`
4. Edit `server/.env` with your credentials
5. Start development: `npm run dev`

### Deployment on Render.com

1. Connect your GitHub repository to Render
2. Set environment variables in Render dashboard
3. Deploy with build command: `npm run install:all && npm run build`
4. Start command: `npm start`

## Usage

1. Register/Login to your account
2. Add birthday contacts with their details
3. The app automatically checks daily and sends reminders
4. Configure your notification preferences

## Tech Stack

- **Frontend**: React, Material-UI
- **Backend**: Node.js, Express
- **Database**: MongoDB Atlas
- **Notifications**: Twilio (SMS/WhatsApp), Nodemailer (Email)
- **Deployment**: Render.com
