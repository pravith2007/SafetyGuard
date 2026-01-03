import { useState, useEffect } from 'react';
import { AlertTriangle, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getUserId } from '../lib/utils';

interface EmergencyConfirmProps {
  isOpen: boolean;
  onConfirm: () => void;
  onDecline: () => void;
  contactCount?: number;
}

export default function EmergencyConfirm({
  isOpen,
  onConfirm,
  onDecline,
  contactCount: propContactCount,
}: EmergencyConfirmProps) {
  const [contactCount, setContactCount] = useState(propContactCount || 0);

  useEffect(() => {
    if (isOpen) {
      const fetchContactCount = async () => {
        try {
          const userId = getUserId();
          const { count } = await supabase
            .from('emergency_contacts')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId);
          setContactCount(count || 0);
        } catch (error) {
          console.error('Error fetching contact count:', error);
          setContactCount(0);
        }
      };
      fetchContactCount();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl sm:rounded-3xl max-w-md w-full shadow-2xl border border-red-500/50 animate-scale-in">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-red-500/20 rounded-full">
              <AlertTriangle className="w-8 h-8 sm:w-10 sm:h-10 text-red-400" />
            </div>
          </div>

          <h2 className="text-white text-xl sm:text-2xl font-bold text-center mb-3">
            Send Emergency Alert?
          </h2>

          <p className="text-gray-300 text-sm sm:text-base text-center mb-2">
            This will send an emergency alert to {contactCount} {contactCount === 1 ? 'contact' : 'contacts'} with your location.
          </p>

          <p className="text-red-400 text-xs sm:text-sm text-center mb-6">
            ⚠️ Only use this in real emergencies
          </p>

          <div className="flex gap-3 sm:gap-4">
            <button
              onClick={onDecline}
              className="flex-1 p-3 sm:p-4 bg-white/10 hover:bg-white/20 rounded-xl text-white font-semibold transition-all touch-manipulation active:scale-95 text-sm sm:text-base"
            >
              Decline
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 p-3 sm:p-4 bg-gradient-to-r from-red-500 to-purple-600 hover:shadow-lg rounded-xl text-white font-semibold transition-all touch-manipulation active:scale-95 flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <Send className="w-4 h-4 sm:w-5 sm:h-5" />
              Send Alert
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

