# SafetyGuard - Women Safety Alert App

A comprehensive safety application designed to help users send emergency alerts quickly and efficiently. Built with React, TypeScript, and modern web technologies.

## Features

### 🚨 Emergency Alert System
- **One-Tap Emergency Button** - Send alerts instantly with a single tap
- **Automatic SMS & WhatsApp** - Sends to all emergency contacts simultaneously
- **Accurate Location Tracking** - GPS-based location with address and accuracy
- **Siren Sound** - Audio alert when emergency button is pressed

### 📱 Communication
- **Twilio SMS Integration** - Automatic SMS sending via Twilio API
- **Native SMS Fallback** - Works without internet using cellular network
- **WhatsApp Integration** - Opens WhatsApp with pre-filled emergency message
- **Multiple Contact Support** - Send alerts to all emergency contacts at once

### 🗺️ Safety Features
- **Nearby Police Stations** - Interactive map showing nearby police stations using Leaflet
- **Emergency Numbers** - Quick access to 911, 112, and 100 (Police)
- **Fake Call** - Simulate incoming calls with ringtone for safety
- **Voice SOS** - Voice-activated emergency alerts
- **Audio Recorder** - Record audio evidence during emergencies

### 📚 Information
- **Safety Tips** - Comprehensive safety information and guidelines
- **Alert History** - Track all emergency alerts sent
- **Contact Management** - Add and manage multiple emergency contacts

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Maps**: Leaflet, React-Leaflet
- **Database**: Supabase
- **SMS**: Twilio API
- **Audio**: Web Audio API

## Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Twilio account (for SMS functionality)
- Supabase account (for data storage)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/pravith2007/SafetyGuard.git
cd SafetyGuard/project
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
Create a `.env` file in the `project` directory:
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
VITE_TWILIO_API_URL=http://localhost:5000
```

4. **Install backend dependencies**
```bash
npm install dotenv express cors twilio
```

5. **Start the backend server**
```bash
npm run server
```

6. **Start the development server**
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
project/
├── src/
│   ├── components/      # React components
│   ├── lib/             # Utility functions
│   ├── types/           # TypeScript types
│   └── App.tsx          # Main app component
├── server.js            # Twilio backend server
├── .env                 # Environment variables (not in git)
└── package.json         # Dependencies
```

## Usage

1. **Add Emergency Contacts**
   - Go to Contacts tab
   - Add trusted contacts with phone numbers
   - All contacts will receive alerts simultaneously

2. **Send Emergency Alert**
   - Tap the emergency button once
   - SMS and WhatsApp messages are sent automatically
   - Location is included in the message

3. **Find Police Stations**
   - Tap "Nearby Police Stations" button
   - View interactive map with nearby stations
   - Get directions to nearest station

## Environment Variables

See `ENV_SETUP.md` for detailed Twilio setup instructions.

## License

This project is open source and available for use.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on GitHub.

