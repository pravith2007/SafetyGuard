import { useState, useEffect } from 'react';
import { Shield, Mic, MapPin, Zap, Building2, Phone } from 'lucide-react';
import EmergencyButton from './components/EmergencyButton';
import ContactsModal from './components/ContactsModal';
import FakeCall from './components/FakeCall';
import AudioRecorder from './components/AudioRecorder';
import AlertHistory from './components/AlertHistory';
import SafetyTips from './components/SafetyTips';
import PoliceStations from './components/PoliceStations';
import BottomNav from './components/BottomNav';
import { supabase } from './lib/supabase';
import {
  getUserId,
  getCurrentLocation,
  getGoogleMapsLink,
  createWhatsAppLink,
  createSMSLink,
  vibrate,
} from './lib/utils';
import { checkInternetConnectivity, isOnline } from './lib/connectivity';
import { sendSMS } from './lib/sms';
import { getQuickEmergencyNumbers } from './lib/emergencyNumbers';
import { configureSMS } from './lib/smsConfig';
import type { EmergencyContact } from './types';

function App() {
  const [activeView, setActiveView] = useState('home');
  const [isFakeCallActive, setIsFakeCallActive] = useState(false);
  const [isAlertSending, setIsAlertSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [contactsNotifiedCount, setContactsNotifiedCount] = useState(0);
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string; accuracy?: number } | null>(null);
  const [isVoiceSOSActive, setIsVoiceSOSActive] = useState(false);
  const [isOnlineState, setIsOnlineState] = useState(true);

  // Configure SMS on app load (reads from .env file)
  useEffect(() => {
    configureSMS();
  }, []);

  useEffect(() => {
    getCurrentLocation()
      .then((loc) => setLocation(loc))
      .catch(() => console.log('Location unavailable'));

    const locationInterval = setInterval(() => {
      getCurrentLocation()
        .then((loc) => setLocation(loc))
        .catch(() => console.log('Location update failed'));
    }, 30000);

    return () => clearInterval(locationInterval);
  }, []);

  // Monitor internet connectivity
  useEffect(() => {
    const checkConnectivity = async () => {
      const online = isOnline();
      setIsOnlineState(online);
      if (online) {
        const hasInternet = await checkInternetConnectivity();
        setIsOnlineState(hasInternet);
      }
    };

    checkConnectivity();
    window.addEventListener('online', checkConnectivity);
    window.addEventListener('offline', () => setIsOnlineState(false));

    const interval = setInterval(checkConnectivity, 5000);

    return () => {
      window.removeEventListener('online', checkConnectivity);
      window.removeEventListener('offline', () => setIsOnlineState(false));
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript.toLowerCase())
          .join('');

        if (transcript.includes('help') || transcript.includes('emergency')) {
          if (!isVoiceSOSActive) {
            setIsVoiceSOSActive(true);
            handleEmergencyAlert('voice_sos');
            setTimeout(() => setIsVoiceSOSActive(false), 3000);
          }
        }
      };

      if (activeView === 'home') {
        recognition.start();
      }

      return () => {
        recognition.stop();
      };
    }
  }, [activeView, isVoiceSOSActive]);

  const handleEmergencyAlert = async (alertType: 'emergency' | 'voice_sos' = 'emergency') => {
    if (isAlertSending) return;

    setIsAlertSending(true);
    vibrate([200, 100, 200, 100, 200]);

    try {
      // Always get fresh location for emergency alerts to ensure accuracy
      const currentLocation = await getCurrentLocation().catch(() => location || null);

      const userId = getUserId();
      const { data: contacts } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', userId);

      const locationText = currentLocation
        ? `📍 Exact Location:
Latitude: ${currentLocation.lat.toFixed(8)}
Longitude: ${currentLocation.lng.toFixed(8)}
${currentLocation.accuracy ? `Accuracy: ±${currentLocation.accuracy.toFixed(1)} meters` : ''}
${currentLocation.address ? `Address: ${currentLocation.address}` : ''}
Map Link: ${getGoogleMapsLink(currentLocation.lat, currentLocation.lng)}`
        : 'Location unavailable';

      const message = `⚠️ EMERGENCY ALERT ⚠️

I am in danger and need help immediately!

${locationText}

Time: ${new Date().toLocaleString()}`;

      if (contacts && contacts.length > 0) {
        const hasInternet = await checkInternetConnectivity();

        // Send SMS and WhatsApp to all contacts immediately on one tap
        contacts.forEach((contact: EmergencyContact, index: number) => {
          // Send SMS immediately (one tap)
          setTimeout(() => {
            // Try Twilio first if internet is available (automatic SMS)
            if (hasInternet) {
              sendSMS(contact.phone, message, true).then((result) => {
                if (result.success && result.method === 'twilio') {
                  console.log(`SMS sent via Twilio to ${contact.name}`);
                } else {
                  // Fallback to native SMS
                  sendSMS(contact.phone, message, false);
                }
              });
            } else {
              // No internet - use native SMS (works via cellular network)
              sendSMS(contact.phone, message, false);
            }
          }, index * 50);

          // Send WhatsApp immediately if internet is available (one tap)
          if (hasInternet) {
            setTimeout(() => {
              const whatsappLink = createWhatsAppLink(contact.phone, message);
              window.open(whatsappLink, '_blank');
            }, index * 50);
          }
        });

        // Save to history if internet is available
        if (hasInternet) {
          try {
            await supabase.from('alert_history').insert({
              user_id: userId,
              alert_type: alertType,
              location_lat: currentLocation?.lat,
              location_lng: currentLocation?.lng,
              message: message,
              contacts_notified: contacts.map((c) => c.id),
            });
          } catch (error) {
            console.error('Error saving to history:', error);
          }
        }

        setContactsNotifiedCount(contacts.length);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setContactsNotifiedCount(0);
        }, 3000);
      } else {
        alert('No emergency contacts added. Please add contacts first.');
      }
    } catch (error) {
      console.error('Error sending alert:', error);
      alert('Failed to send alert. Please try again.');
    } finally {
      setIsAlertSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(239,68,68,0.1),transparent_50%),radial-gradient(circle_at_70%_50%,rgba(168,85,247,0.1),transparent_50%)]" />

      <div className="relative z-10">
        <header className="p-4 sm:p-6 bg-gradient-to-b from-black/40 to-transparent backdrop-blur-sm border-b border-white/5">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-gradient-to-br from-red-500 to-purple-600 rounded-xl">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-white text-lg sm:text-xl font-bold">SafeGuard</h1>
                <p className="text-gray-400 text-xs">Women Safety Alert</p>
              </div>
            </div>
            {location && (
              <div className="flex items-center gap-1.5 sm:gap-2 text-green-400 text-xs sm:text-sm">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Live</span>
              </div>
            )}
          </div>
        </header>

        {activeView === 'home' && (
          <main className="px-4 sm:px-6 pt-6 sm:pt-8 pb-32">
            <div className="max-w-md mx-auto space-y-6 sm:space-y-8">
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-white text-2xl sm:text-3xl font-bold mb-2">
                  Stay Safe, Stay Strong
                </h2>
                <p className="text-gray-400 text-sm sm:text-base">
                  Help is just one tap away
                </p>
              </div>

              <div className="flex justify-center">
                <EmergencyButton
                  onTrigger={() => handleEmergencyAlert('emergency')}
                  disabled={isAlertSending}
                />
              </div>

              {isVoiceSOSActive && (
                <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/50 rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-3 animate-pulse">
                  <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-white font-semibold text-sm sm:text-base">Voice SOS Activated!</p>
                    <p className="text-gray-300 text-xs sm:text-sm">Sending emergency alert...</p>
                  </div>
                </div>
              )}

              {showSuccess && (
                <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/50 rounded-2xl p-3 sm:p-4 flex items-center gap-2 sm:gap-3">
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-white font-semibold text-sm sm:text-base">Alert Sent Successfully!</p>
                    <p className="text-gray-300 text-xs sm:text-sm">
                      Notified {contactsNotifiedCount} {contactsNotifiedCount === 1 ? 'contact' : 'contacts'} with your location
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <button
                  onClick={() => setActiveView('fake-call')}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6 hover:bg-white/10 transition-all group touch-manipulation active:scale-95"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-110 transition-transform mx-auto">
                    <span className="text-xl sm:text-2xl">📞</span>
                  </div>
                  <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">Fake Call</h3>
                  <p className="text-gray-400 text-xs">Simulate incoming call</p>
                </button>

                <button
                  onClick={() => {
                    setIsVoiceSOSActive(true);
                    setTimeout(() => setIsVoiceSOSActive(false), 2000);
                  }}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6 hover:bg-white/10 transition-all group touch-manipulation active:scale-95"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-110 transition-transform mx-auto">
                    <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">Voice SOS</h3>
                  <p className="text-gray-400 text-xs">Say "HELP"</p>
                </button>

                <button
                  onClick={() => setActiveView('police-stations')}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6 hover:bg-white/10 transition-all group touch-manipulation active:scale-95 col-span-2"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-110 transition-transform mx-auto">
                    <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">Nearby Police Stations</h3>
                  <p className="text-gray-400 text-xs">Find police stations on map</p>
                </button>
              </div>

              <AudioRecorder />

              {/* Emergency Numbers Quick Access */}
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-base sm:text-lg">
                  <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
                  Emergency Numbers
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                  {getQuickEmergencyNumbers().map((number, index) => (
                    <a
                      key={index}
                      href={`tel:${number.number.replace(/[^\d+]/g, '')}`}
                      className="bg-gradient-to-r from-red-500/20 to-purple-600/20 hover:from-red-500/30 hover:to-purple-600/30 rounded-xl p-3 text-center transition-all touch-manipulation active:scale-95"
                    >
                      <p className="text-white font-bold text-lg sm:text-xl">{number.number}</p>
                      <p className="text-gray-400 text-xs mt-1">{number.name}</p>
                    </a>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-r from-red-500/10 to-purple-600/10 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6">
                <h3 className="text-white font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-base sm:text-lg">
                  <span className="text-lg sm:text-xl">💡</span>
                  Quick Safety Tips
                </h3>
                <ul className="space-y-1.5 sm:space-y-2 text-gray-300 text-xs sm:text-sm">
                  <li>• Tap emergency button once to send alerts to all contacts</li>
                  <li>• Add multiple trusted contacts for better coverage</li>
                  <li>• Keep location services enabled</li>
                  <li>• Use fake call in uncomfortable situations</li>
                  <li>• Voice SOS works even when screen is locked</li>
                </ul>
                <button
                  onClick={() => setActiveView('tips')}
                  className="mt-3 sm:mt-4 w-full py-2 sm:py-2.5 bg-gradient-to-r from-red-500/20 to-purple-600/20 hover:from-red-500/30 hover:to-purple-600/30 rounded-xl text-white text-sm sm:text-base font-semibold transition-all touch-manipulation active:scale-95"
                >
                  View All Safety Tips
                </button>
              </div>
            </div>
          </main>
        )}

        {activeView === 'fake-call' && !isFakeCallActive && (
          <div className="px-4 sm:px-6 pt-6 sm:pt-8 pb-32">
            <div className="max-w-md mx-auto space-y-4 sm:space-y-6">
              <div className="text-center mb-6 sm:mb-8">
                <h2 className="text-white text-2xl sm:text-3xl font-bold mb-2">Fake Call</h2>
                <p className="text-gray-400 text-sm sm:text-base">Get out of uncomfortable situations safely</p>
              </div>

              <button
                onClick={() => setIsFakeCallActive(true)}
                className="w-full p-6 sm:p-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl text-white font-bold text-lg sm:text-xl hover:shadow-2xl transition-all active:scale-95 touch-manipulation"
              >
                Start Fake Call
              </button>

              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6">
                <h3 className="text-white font-semibold mb-2 sm:mb-3 text-base sm:text-lg">How it works</h3>
                <ul className="space-y-1.5 sm:space-y-2 text-gray-300 text-xs sm:text-sm">
                  <li>• Simulates a realistic incoming call</li>
                  <li>• Shows caller name and duration</li>
                  <li>• Looks completely authentic</li>
                  <li>• Use to exit any situation safely</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <FakeCall isActive={isFakeCallActive} onEnd={() => setIsFakeCallActive(false)} />

      <ContactsModal
        isOpen={activeView === 'contacts'}
        onClose={() => setActiveView('home')}
      />

      {activeView === 'tips' && (
        <SafetyTips onClose={() => setActiveView('home')} />
      )}

      {activeView === 'police-stations' && (
        <PoliceStations onClose={() => setActiveView('home')} />
      )}

      <AlertHistory
        isOpen={activeView === 'history'}
        onClose={() => setActiveView('home')}
      />

      <BottomNav activeView={activeView} onViewChange={setActiveView} />
    </div>
  );
}

export default App;
