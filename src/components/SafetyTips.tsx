import { Shield, MapPin, Phone, Users, AlertTriangle, Lightbulb, ArrowLeft } from 'lucide-react';

interface SafetyTipsProps {
  onClose: () => void;
}

export default function SafetyTips({ onClose }: SafetyTipsProps) {
  const safetyTips = [
    {
      icon: Shield,
      title: 'Emergency Button',
      tips: [
        'Tap the emergency button once to instantly send alerts to all your contacts',
        'Your location will be shared automatically',
        'Keep your phone accessible at all times',
        'Test the button regularly to ensure it works',
      ],
    },
    {
      icon: Users,
      title: 'Contact Management',
      tips: [
        'Add multiple trusted contacts for better safety coverage',
        'Include family, friends, and local authorities',
        'Keep contact information updated regularly',
        'Set primary contacts for quick access',
      ],
    },
    {
      icon: MapPin,
      title: 'Location Safety',
      tips: [
        'Always keep location services enabled',
        'Share your location with trusted contacts before going out',
        'Be aware of your surroundings',
        'Have a planned route and stick to well-lit areas',
      ],
    },
    {
      icon: Phone,
      title: 'Using Fake Call',
      tips: [
        'Use fake call feature to exit uncomfortable situations',
        'Practice using it so it feels natural',
        'Have a pre-planned excuse ready',
        'Act confidently when using the feature',
      ],
    },
    {
      icon: AlertTriangle,
      title: 'When in Danger',
      tips: [
        'Stay calm and assess the situation',
        'Use the emergency button immediately',
        'Move to a public, well-lit area if possible',
        'Trust your instincts - if something feels wrong, leave',
        'Keep your phone charged and accessible',
      ],
    },
    {
      icon: Lightbulb,
      title: 'Prevention Tips',
      tips: [
        'Inform someone about your plans and expected return time',
        'Avoid isolated areas, especially at night',
        'Keep emergency contacts updated in the app',
        'Stay alert and avoid distractions like headphones in risky areas',
        'Have a safety plan for different scenarios',
        'Consider taking self-defense classes',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(239,68,68,0.1),transparent_50%),radial-gradient(circle_at_70%_50%,rgba(168,85,247,0.1),transparent_50%)]" />

      <div className="relative z-10">
        <header className="p-4 sm:p-6 bg-gradient-to-b from-black/40 to-transparent backdrop-blur-sm border-b border-white/5">
          <div className="max-w-md mx-auto flex items-center gap-3 sm:gap-4">
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors touch-manipulation active:scale-95"
            >
              <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-gradient-to-br from-red-500 to-purple-600 rounded-xl">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-white text-lg sm:text-xl font-bold">Safety Tips</h1>
                <p className="text-gray-400 text-xs">Stay safe and informed</p>
              </div>
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 pt-6 sm:pt-8 pb-32">
          <div className="max-w-md mx-auto space-y-4 sm:space-y-6">
            {safetyTips.map((category, index) => {
              const Icon = category.icon;
              return (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <div className="p-2 sm:p-2.5 bg-gradient-to-br from-red-500/20 to-purple-600/20 rounded-xl">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <h2 className="text-white font-bold text-lg sm:text-xl">{category.title}</h2>
                  </div>
                  <ul className="space-y-2 sm:space-y-3">
                    {category.tips.map((tip, tipIndex) => (
                      <li key={tipIndex} className="flex items-start gap-2 sm:gap-3">
                        <span className="text-red-400 text-lg sm:text-xl mt-0.5 flex-shrink-0">•</span>
                        <span className="text-gray-300 text-sm sm:text-base leading-relaxed">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            <div className="bg-gradient-to-r from-red-500/10 to-purple-600/10 backdrop-blur-sm border border-red-500/30 rounded-2xl p-4 sm:p-6 mt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-white font-semibold mb-2 text-base sm:text-lg">Remember</h3>
                  <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                    Your safety is the top priority. If you ever feel threatened or uncomfortable, don't hesitate to use the emergency button. All your contacts will be notified immediately with your location.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

