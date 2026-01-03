// SMS Configuration
// Reads Twilio configuration from environment variables
// Set VITE_TWILIO_API_URL in .env file

import { setTwilioConfig } from './sms';

// Configure Twilio for automatic SMS sending using environment variables
export function configureSMS() {
  const apiUrl = import.meta.env.VITE_TWILIO_API_URL;

  if (apiUrl) {
    // Configure Twilio using environment variable
    setTwilioConfig({
      accountSid: '', // Not needed on client (handled by backend)
      authToken: '', // Not needed on client (handled by backend)
      fromNumber: '', // Not needed on client (handled by backend)
      apiUrl: apiUrl, // Backend API URL from .env
    });
    console.log('✅ Twilio SMS configured with API URL:', apiUrl);
  } else {
    console.log('ℹ️ Twilio not configured. Using native SMS fallback.');
    console.log('   Set VITE_TWILIO_API_URL in .env to enable automatic SMS');
  }
}

