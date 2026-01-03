// Emergency numbers by country/region
export interface EmergencyNumber {
  name: string;
  number: string;
  type: 'police' | 'fire' | 'medical' | 'general';
  country?: string;
}

export const EMERGENCY_NUMBERS: EmergencyNumber[] = [
  // Universal
  { name: 'Emergency Services', number: '112', type: 'general', country: 'EU/International' },
  { name: 'Emergency Services', number: '911', type: 'general', country: 'US/Canada' },
  
  // US
  { name: 'Police', number: '911', type: 'police', country: 'US' },
  { name: 'Fire Department', number: '911', type: 'fire', country: 'US' },
  { name: 'Medical Emergency', number: '911', type: 'medical', country: 'US' },
  
  // Common International
  { name: 'Emergency Services', number: '999', type: 'general', country: 'UK' },
  { name: 'Emergency Services', number: '000', type: 'general', country: 'Australia' },
  { name: 'Emergency Services', number: '111', type: 'general', country: 'New Zealand' },
  { name: 'Police', number: '100', type: 'police', country: 'India' },
  { name: 'Emergency Services', number: '110', type: 'general', country: 'Japan' },
  { name: 'Emergency Services', number: '119', type: 'general', country: 'South Korea' },
  { name: 'Emergency Services', number: '112', type: 'general', country: 'Russia' },
  { name: 'Emergency Services', number: '112', type: 'general', country: 'Turkey' },
  
  // Additional numbers
  { name: 'Poison Control', number: '1-800-222-1222', type: 'medical', country: 'US' },
  { name: 'Suicide Prevention', number: '988', type: 'general', country: 'US' },
];

export function getEmergencyNumbers(country?: string): EmergencyNumber[] {
  if (country) {
    return EMERGENCY_NUMBERS.filter(n => n.country === country || !n.country);
  }
  return EMERGENCY_NUMBERS;
}

export function getQuickEmergencyNumbers(): EmergencyNumber[] {
  // Return the most common emergency numbers (911, 112, 100 - Police)
  return [
    EMERGENCY_NUMBERS.find(n => n.number === '911' && n.type === 'general')!,
    EMERGENCY_NUMBERS.find(n => n.number === '112' && n.type === 'general')!,
    EMERGENCY_NUMBERS.find(n => n.number === '100' && n.type === 'police')!,
  ].filter(Boolean);
}

