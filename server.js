require("dotenv").config();
const express = require("express");
const cors = require("cors");
const twilio = require("twilio");

const app = express();
app.use(cors());
app.use(express.json());

// Validate environment variables
if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
  console.error("❌ Error: Twilio environment variables are not set!");
  console.error("Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env file");
  process.exit(1);
}

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// SMS endpoint (matches frontend expectation)
app.post("/send-sms", async (req, res) => {
  try {
    const { to, message } = req.body;

    if (!to || !message) {
      return res.status(400).json({ 
        success: false, 
        error: "Missing 'to' or 'message' in request body" 
      });
    }

    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log(`✅ SMS sent to ${to} - SID: ${result.sid}`);
    res.json({ success: true, sid: result.sid });
  } catch (error) {
    console.error("❌ Error sending SMS:", error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// SOS endpoint (for bulk sending if needed)
app.post("/send-sos", async (req, res) => {
  const { contacts, location } = req.body;

  const messageBody =
    `🚨 EMERGENCY ALERT\n` +
    `I am in danger.\n\n` +
    `Live Location:\n${location}`;

  try {
    // Send SMS to ALL contacts
    const promises = contacts.map(number =>
      client.messages.create({
        body: messageBody,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: number
      })
    );

    await Promise.all(promises);

    res.json({ success: true, message: "SMS sent successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Twilio SMS Server running on port ${PORT}`);
  console.log(`📱 Twilio Phone: ${process.env.TWILIO_PHONE_NUMBER}`);
});