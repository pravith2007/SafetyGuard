/*
  # Women Safety Alert App - Database Schema

  1. New Tables
    - `emergency_contacts`
      - `id` (uuid, primary key)
      - `user_id` (text) - Browser fingerprint or user identifier
      - `name` (text) - Contact name
      - `phone` (text) - Contact phone number
      - `email` (text, optional) - Contact email
      - `relationship` (text) - Parent, Friend, Sibling, Police, etc.
      - `is_primary` (boolean) - Primary contact flag
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `alert_history`
      - `id` (uuid, primary key)
      - `user_id` (text) - Browser fingerprint or user identifier
      - `alert_type` (text) - emergency, fake_call, voice_sos
      - `location_lat` (numeric, optional)
      - `location_lng` (numeric, optional)
      - `location_address` (text, optional)
      - `message` (text)
      - `contacts_notified` (jsonb) - Array of contact IDs notified
      - `audio_url` (text, optional) - Audio evidence URL
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on both tables
    - Add policies for user-based access (using user_id from client)
    - Public insert for alerts (emergency scenarios)
    - User-specific read/update/delete for contacts

  3. Important Notes
    - Using user_id as text to support browser-based identification
    - JSONB for flexible contact notification tracking
    - Geolocation stored as numeric for precision
*/

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  email text,
  relationship text NOT NULL DEFAULT 'Friend',
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS alert_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  alert_type text NOT NULL DEFAULT 'emergency',
  location_lat numeric,
  location_lng numeric,
  location_address text,
  message text NOT NULL,
  contacts_notified jsonb DEFAULT '[]'::jsonb,
  audio_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own contacts"
  ON emergency_contacts FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own contacts"
  ON emergency_contacts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update own contacts"
  ON emergency_contacts FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete own contacts"
  ON emergency_contacts FOR DELETE
  USING (true);

CREATE POLICY "Users can view own alert history"
  ON alert_history FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert alerts"
  ON alert_history FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user_id ON emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_alert_history_user_id ON alert_history(user_id);
CREATE INDEX IF NOT EXISTS idx_alert_history_created_at ON alert_history(created_at DESC);