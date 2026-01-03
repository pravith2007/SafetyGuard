import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, X, AlertCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { getCurrentLocation } from '../lib/utils';

// Default marker icon (using CDN URLs as fallback for Vite)
const DefaultIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Custom icon for police stations
const policeIcon = L.icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#1e40af">
      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
      <circle cx="12" cy="12" r="4" fill="white"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

interface PoliceStation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address?: string;
  phone?: string;
  distance?: number;
}

interface PoliceStationsProps {
  onClose: () => void;
}

// Component to update map center when location changes
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function PoliceStations({ onClose }: PoliceStationsProps) {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [policeStations, setPoliceStations] = useState<PoliceStation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPoliceStations();
  }, []);

  const loadPoliceStations = async () => {
    try {
      setLoading(true);
      const location = await getCurrentLocation();
      setUserLocation([location.lat, location.lng]);

      // Use Overpass API to find nearby police stations (open source)
      const overpassUrl = 'https://overpass-api.de/api/interpreter';
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="police"](around:5000,${location.lat},${location.lng});
          way["amenity"="police"](around:5000,${location.lat},${location.lng});
          relation["amenity"="police"](around:5000,${location.lat},${location.lng});
        );
        out center meta;
      `;

      const response = await fetch(overpassUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `data=${encodeURIComponent(query)}`,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch police stations');
      }

      const data = await response.json();
      const stations: PoliceStation[] = [];

      data.elements.forEach((element: any, index: number) => {
        const lat = element.lat || element.center?.lat;
        const lng = element.lon || element.center?.lon;

        if (lat && lng) {
          // Calculate distance
          const distance = calculateDistance(location.lat, location.lng, lat, lng);
          
          stations.push({
            id: element.id?.toString() || `station-${index}`,
            name: element.tags?.name || `Police Station ${index + 1}`,
            lat,
            lng,
            address: element.tags?.['addr:full'] || element.tags?.['addr:street'] || '',
            phone: element.tags?.phone || '',
            distance,
          });
        }
      });

      // Sort by distance
      stations.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      setPoliceStations(stations.slice(0, 20)); // Limit to 20 closest
    } catch (err) {
      console.error('Error loading police stations:', err);
      setError('Unable to load police stations. Please check your internet connection.');
      // Fallback: Use sample police stations near user location if available
      if (userLocation) {
        setPoliceStations(getSamplePoliceStations(userLocation[0], userLocation[1]));
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Fallback function to create sample stations if API fails
  const getSamplePoliceStations = (lat: number, lng: number): PoliceStation[] => {
    return [
      {
        id: '1',
        name: 'Nearest Police Station',
        lat: lat + 0.01,
        lng: lng + 0.01,
        address: 'Check local directory',
        distance: 1.5,
      },
      {
        id: '2',
        name: 'Police Station 2',
        lat: lat - 0.01,
        lng: lng + 0.015,
        address: 'Check local directory',
        distance: 2.0,
      },
    ];
  };

  if (!userLocation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 animate-spin" />
          <p>Loading your location...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(239,68,68,0.1),transparent_50%),radial-gradient(circle_at_70%_50%,rgba(168,85,247,0.1),transparent_50%)]" />

      <div className="relative z-10">
        <header className="p-4 sm:p-6 bg-gradient-to-b from-black/40 to-transparent backdrop-blur-sm border-b border-white/5">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-white text-lg sm:text-xl font-bold">Nearby Police Stations</h1>
                <p className="text-gray-400 text-xs">{policeStations.length} stations found</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors touch-manipulation active:scale-95"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </button>
          </div>
        </header>

        <main className="relative h-[calc(100vh-120px)]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-white text-center">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 animate-spin" />
                <p>Loading police stations...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full p-4">
              <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/50 rounded-2xl p-6 text-center max-w-md">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
                <p className="text-white font-semibold mb-2">Error</p>
                <p className="text-gray-300 text-sm">{error}</p>
              </div>
            </div>
          ) : (
            <MapContainer
              center={userLocation}
              zoom={13}
              style={{ height: '100%', width: '100%', zIndex: 1 }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapUpdater center={userLocation} />

              {/* User location marker */}
              <Marker position={userLocation} icon={DefaultIcon}>
                <Popup>
                  <div className="text-center">
                    <p className="font-semibold">Your Location</p>
                  </div>
                </Popup>
              </Marker>

              {/* Police station markers */}
              {policeStations.map((station) => (
                <Marker
                  key={station.id}
                  position={[station.lat, station.lng]}
                  icon={policeIcon}
                >
                  <Popup>
                    <div className="min-w-[200px]">
                      <p className="font-semibold text-blue-600 mb-1">{station.name}</p>
                      {station.address && <p className="text-sm text-gray-600 mb-1">{station.address}</p>}
                      {station.phone && <p className="text-sm text-gray-600 mb-1">📞 {station.phone}</p>}
                      {station.distance && (
                        <p className="text-sm text-gray-500">
                          📍 {station.distance.toFixed(2)} km away
                        </p>
                      )}
                      <a
                        href={`https://www.google.com/maps/dir/${userLocation[0]},${userLocation[1]}/${station.lat},${station.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-sm text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Get Directions →
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}

          {/* Station list overlay */}
          {!loading && !error && policeStations.length > 0 && (
            <div className="absolute bottom-4 left-4 right-4 max-w-md mx-auto max-h-48 overflow-y-auto bg-black/80 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
              <h3 className="text-white font-semibold mb-2 text-sm">Nearby Stations</h3>
              <div className="space-y-2">
                {policeStations.slice(0, 5).map((station) => (
                  <div
                    key={station.id}
                    className="bg-white/5 rounded-lg p-2 text-white text-xs"
                  >
                    <p className="font-semibold">{station.name}</p>
                    {station.distance && (
                      <p className="text-gray-400">{station.distance.toFixed(2)} km away</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

