# Twilio SMS Setup Guide

To enable automatic SMS sending via Twilio (when internet is available), you need to set up a backend server.

## Why Backend is Required

Twilio requires authentication with Account SID and Auth Token, which should **never** be exposed in client-side code. You need a backend server to securely handle Twilio API calls.

## Backend Setup (Node.js/Express Example)

### 1. Install Twilio SDK

```bash
npm install twilio express cors
```

### 2. Create Backend Server (server.js)

```javascript
const express = require('express');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
app.use(cors());
app.use(express.json());

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER; // Your Twilio phone number

const client = twilio(accountSid, authToken);

app.post('/send-sms', async (req, res) => {
  try {
    const { to, message } = req.body;

    const result = await client.messages.create({
      body: message,
      from: fromNumber,
      to: to,
    });

    res.json({ success: true, sid: result.sid });
  } catch (error) {
    console.error('Error sending SMS:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### 3. Set Environment Variables

Create a `.env` file:

```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

### 4. Configure Frontend

In your frontend code (e.g., `src/lib/sms.ts`), update the API URL:

```typescript
import { setTwilioConfig } from './lib/sms';

// Set your backend API URL
setTwilioConfig({
  accountSid: '', // Not needed on client
  authToken: '', // Not needed on client
  fromNumber: '', // Not needed on client
  apiUrl: 'http://localhost:3001', // Your backend URL
});
```

## Alternative: Native SMS (No Backend Required)

The app currently uses native SMS protocol (`sms:`) which:
- Works on mobile devices without internet (uses cellular network)
- Opens the default SMS app
- Doesn't require any backend setup
- Works immediately without configuration

## Twilio Setup Steps

1. Sign up for Twilio account: https://www.twilio.com/try-twilio
2. Get a phone number from Twilio
3. Get your Account SID and Auth Token from Twilio Console
4. Set up the backend server as shown above
5. Deploy backend server (Heroku, Railway, Vercel, etc.)
6. Update frontend with your backend API URL

## Notes

- Native SMS (`sms:` protocol) is currently the default and works without any setup
- Twilio setup is optional and requires backend infrastructure
- For production, use environment variables and secure your backend API

