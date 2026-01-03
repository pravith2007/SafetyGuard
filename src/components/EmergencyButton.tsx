import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { playSirenSound } from '../lib/audio';

interface EmergencyButtonProps {
  onTrigger: () => void;
  disabled?: boolean;
}

export default function EmergencyButton({ onTrigger, disabled }: EmergencyButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = () => {
    if (disabled) return;

    setIsPressed(true);
    // Play siren sound
    playSirenSound(3000);
    // Trigger emergency alert immediately
    onTrigger();
    
    // Reset pressed state after animation
    setTimeout(() => setIsPressed(false), 300);
  };

  return (
    <div className="relative flex items-center justify-center">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className={`w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-gradient-to-br from-red-500/20 to-purple-600/20 blur-2xl animate-pulse-slow ${isPressed ? 'scale-125' : 'scale-100'} transition-transform duration-300`} />
      </div>

      <div className="relative">
        <button
          onClick={handleClick}
          disabled={disabled}
          className={`relative w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br from-red-500 to-purple-600 shadow-2xl
            flex items-center justify-center transition-all duration-300 active:scale-95 touch-manipulation
            ${isPressed ? 'scale-105 shadow-red-500/50' : 'scale-100'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 cursor-pointer'}
            border-4 border-white/20`}
        >
          <div className="text-center px-2">
            <AlertCircle className={`w-12 h-12 sm:w-20 sm:h-20 text-white mx-auto mb-2 sm:mb-4 ${isPressed ? 'animate-bounce' : ''}`} />
            <p className="text-white text-lg sm:text-2xl font-bold tracking-wide">
              {isPressed ? 'SENDING...' : 'EMERGENCY'}
            </p>
            <p className="text-white/80 text-xs sm:text-sm mt-1 sm:mt-2">
              {isPressed ? 'Alert Sent!' : 'Tap to Send Alert'}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}
