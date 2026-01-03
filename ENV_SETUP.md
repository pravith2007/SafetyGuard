# Environment Variables Setup for Twilio SMS

## Step 1: Create .env File

Create a `.env` file in the `project` directory with the following content:

```env
# Twilio Configuration
# Get these from https://console.twilio.com/

TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890

# Backend API URL (for frontend)
# If running locally, use: http://localhost:5000
# If deployed, use your deployed backend URL
VITE_TWILIO_API_URL=http://localhost:5000
```

## Step 2: Get Twilio Credentials

1. Sign up for Twilio: https://www.twilio.com/try-twilio
2. Go to Twilio Console: https://console.twilio.com/
3. Get your credentials:
   - **Account SID**: Found on the dashboard
   - **Auth Token**: Found on the dashboard (click to reveal)
   - **Phone Number**: Get a Twilio phone number from the Phone Numbers section

## Step 3: Update .env File

Replace the placeholder values in `.env`:
- `your_account_sid_here` → Your actual Account SID
- `your_auth_token_here` → Your actual Auth Token
- `+1234567890` → Your Twilio phone number (with country code, e.g., +1234567890)

## Step 4: Install Backend Dependencies

```bash
cd project
npm install dotenv express cors twilio
```

## Step 5: Start the Backend Server

In one terminal:
```bash
cd project
npm run server
```

The server will run on `http://localhost:5000`

## Step 6: Start the Frontend

In another terminal:
```bash
cd project
npm run dev
```

Or run both together:
```bash
npm install -g concurrently
npm run dev:all
```

## Step 7: Test

1. Open the app in browser (usually `http://localhost:5173`)
2. Add emergency contacts
3. Tap the emergency button
4. SMS will be sent automatically via Twilio!

## Troubleshooting

- **"Twilio not configured"**: Make sure `VITE_TWILIO_API_URL` is set in `.env`
- **"Server not running"**: Start the backend server with `npm run server`
- **"Invalid credentials"**: Check your Twilio Account SID and Auth Token
- **"Invalid phone number"**: Ensure phone numbers include country code (e.g., +1234567890)

## Security Note

⚠️ **Never commit `.env` file to git!** It's already in `.gitignore`.

