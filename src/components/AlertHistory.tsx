import { useState, useEffect } from 'react';
import { Clock, MapPin, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getUserId, formatDate, getGoogleMapsLink } from '../lib/utils';
import type { AlertHistory as AlertHistoryType } from '../types';

interface AlertHistoryProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AlertHistory({ isOpen, onClose }: AlertHistoryProps) {
  const [alerts, setAlerts] = useState<AlertHistoryType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchAlerts();
    }
  }, [isOpen]);

  const fetchAlerts = async () => {
    setLoading(true);
    const userId = getUserId();
    const { data, error } = await supabase
      .from('alert_history')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error && data) {
      setAlerts(data);
    }
    setLoading(false);
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'emergency':
        return '🚨';
      case 'fake_call':
        return '📞';
      case 'voice_sos':
        return '🎤';
      default:
        return '⚠️';
    }
  };

  const getAlertLabel = (type: string) => {
    switch (type) {
      case 'emergency':
        return 'Emergency Alert';
      case 'fake_call':
        return 'Fake Call';
      case 'voice_sos':
        return 'Voice SOS';
      default:
        return 'Alert';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl sm:rounded-3xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden shadow-2xl border border-white/10">
        <div className="p-4 sm:p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-red-500/10 to-purple-600/10">
          <h2 className="text-xl sm:text-2xl font-bold text-white">Alert History</h2>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full transition-colors touch-manipulation active:scale-95"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(95vh-120px)] sm:max-h-[calc(90vh-140px)]">
          {loading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-400">Loading alerts...</p>
            </div>
          ) : alerts.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No alerts sent yet</p>
              <p className="text-sm mt-1">Your alert history will appear here</p>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-3 sm:p-4 border border-white/10 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="text-2xl sm:text-3xl flex-shrink-0">{getAlertIcon(alert.alert_type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1 gap-2 flex-wrap">
                        <h3 className="text-white font-semibold text-sm sm:text-base">
                          {getAlertLabel(alert.alert_type)}
                        </h3>
                        <span className="text-xs text-gray-400 flex-shrink-0">
                          {formatDate(alert.created_at)}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs sm:text-sm mb-2 break-words">{alert.message}</p>
                      {alert.location_lat && alert.location_lng && (
                        <a
                          href={getGoogleMapsLink(alert.location_lat, alert.location_lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors touch-manipulation"
                        >
                          <MapPin className="w-3 h-3" />
                          View Location
                        </a>
                      )}
                      {alert.contacts_notified && alert.contacts_notified.length > 0 && (
                        <p className="text-xs text-gray-500 mt-2">
                          Sent to {alert.contacts_notified.length} contact(s)
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
