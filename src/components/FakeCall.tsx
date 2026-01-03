import { useState, useEffect, useRef } from 'react';
import { Phone, PhoneOff, Volume2 } from 'lucide-react';
import { playRingtone } from '../lib/audio';

interface FakeCallProps {
  isActive: boolean;
  onEnd: () => void;
}

export default function FakeCall({ isActive, onEnd }: FakeCallProps) {
  const [duration, setDuration] = useState(0);
  const [callerName] = useState('Mom');
  const stopRingtoneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!isActive) {
      setDuration(0);
      // Stop ringtone when call ends
      if (stopRingtoneRef.current) {
        stopRingtoneRef.current();
        stopRingtoneRef.current = null;
      }
      return;
    }

    // Play ringtone when fake call starts
    stopRingtoneRef.current = playRingtone();

    const interval = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(interval);
      if (stopRingtoneRef.current) {
        stopRingtoneRef.current();
        stopRingtoneRef.current = null;
      }
    };
  }, [isActive]);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-purple-900/50 to-gray-900 z-50 flex flex-col items-center justify-between p-4 sm:p-8 animate-fade-in">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_50%)]" />

      <div className="relative flex flex-col items-center pt-12 sm:pt-20">
        <div className="relative mb-4 sm:mb-6">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-purple-600 rounded-full blur-2xl opacity-50 animate-pulse" />
          <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-red-500 to-purple-600 flex items-center justify-center border-4 border-white/20">
            <span className="text-4xl sm:text-5xl">👩</span>
          </div>
        </div>

        <h1 className="text-white text-2xl sm:text-4xl font-bold mb-2">{callerName}</h1>
        <p className="text-gray-400 text-base sm:text-lg mb-1">Incoming Call...</p>
        <p className="text-white text-xl sm:text-2xl font-mono">{formatDuration(duration)}</p>

        <div className="flex items-center gap-2 sm:gap-3 mt-6 sm:mt-8 text-gray-400 text-sm sm:text-base">
          <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
          <span>Speaker On</span>
        </div>
      </div>

      <div className="relative w-full max-w-md space-y-3 sm:space-y-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-8 px-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((key) => (
            <button
              key={key}
              className="aspect-square rounded-xl sm:rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 text-white text-xl sm:text-2xl font-semibold hover:bg-white/10 transition-all active:scale-95 touch-manipulation"
            >
              {key}
            </button>
          ))}
        </div>

        <button
          onClick={onEnd}
          className="w-full p-4 sm:p-6 bg-red-500 hover:bg-red-600 rounded-full text-white font-bold text-lg sm:text-xl flex items-center justify-center gap-2 sm:gap-3 transition-all active:scale-95 shadow-lg shadow-red-500/50 touch-manipulation"
        >
          <PhoneOff className="w-5 h-5 sm:w-6 sm:h-6" />
          End Call
        </button>
      </div>
    </div>
  );
}
