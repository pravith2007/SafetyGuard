export interface EmergencyContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface AlertHistory {
  id: string;
  user_id: string;
  alert_type: 'emergency' | 'fake_call' | 'voice_sos';
  location_lat?: number;
  location_lng?: number;
  location_address?: string;
  message: string;
  contacts_notified: string[];
  audio_url?: string;
  created_at: string;
}

export interface LocationData {
  lat: number;
  lng: number;
  address?: string;
  accuracy?: number;
}
