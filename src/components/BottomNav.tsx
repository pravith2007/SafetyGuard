import { Users, Clock, Phone, Home, Shield } from 'lucide-react';

interface BottomNavProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

export default function BottomNav({ activeView, onViewChange }: BottomNavProps) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'contacts', icon: Users, label: 'Contacts' },
    { id: 'tips', icon: Shield, label: 'Tips' },
    { id: 'history', icon: Clock, label: 'History' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900 via-gray-900/95 to-transparent backdrop-blur-lg border-t border-white/10 z-40 safe-area-inset-bottom">
      <div className="max-w-md mx-auto px-2 sm:px-4 py-2 sm:py-3">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`flex flex-col items-center gap-0.5 sm:gap-1 p-1.5 sm:p-2 rounded-xl transition-all touch-manipulation active:scale-95 min-w-[60px] ${
                  isActive
                    ? 'text-white scale-105 sm:scale-110'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                <div
                  className={`p-1.5 sm:p-2 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-br from-red-500 to-purple-600 shadow-lg shadow-red-500/30'
                      : 'bg-white/5'
                  }`}
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="text-[10px] sm:text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
