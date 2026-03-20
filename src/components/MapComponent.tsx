import React from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useEffect, useState } from 'react';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface MapComponentProps {
  category: string;
  location?: { lat: number; lng: number };
}

function NearbySearch({ category }: { category: string }) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [places, setPlaces] = useState<google.maps.places.Place[]>([]);

  useEffect(() => {
    if (!placesLib || !map) return;

    const center = map.getCenter();
    if (!center) return;

    // Map categories to search terms
    const queryMap: Record<string, string> = {
      'Medical': 'hospital',
      'Accident': 'police station',
      'Disaster': 'emergency shelter',
      'General': 'help center'
    };

    placesLib.Place.searchByText({
      textQuery: queryMap[category] || 'hospital',
      fields: ['displayName', 'location', 'formattedAddress'],
      locationBias: center,
      maxResultCount: 5,
    }).then(({ places }) => setPlaces(places));
  }, [placesLib, map, category]);

  return (
    <>
      {places.map((p) => (
        <AdvancedMarker key={p.id} position={p.location} title={p.displayName}>
          <Pin background="#ef4444" glyphColor="#fff" />
        </AdvancedMarker>
      ))}
    </>
  );
}

export default function MapComponent({ category, location }: MapComponentProps) {
  const [userLocation, setUserLocation] = useState(location || { lat: 37.42, lng: -122.08 });

  useEffect(() => {
    if (!location && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn("Geolocation failed", err)
      );
    }
  }, [location]);

  if (!hasValidKey) {
    return (
      <div className="h-64 w-full bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-500 text-sm p-4 text-center border border-dashed border-zinc-300">
        Google Maps API Key Required for nearby help detection.
      </div>
    );
  }

  return (
    <div className="h-80 w-full rounded-xl overflow-hidden border border-zinc-200 shadow-sm">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={userLocation}
          defaultZoom={13}
          mapId="LIFEBRIDGE_MAP"
          {...({ internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'] } as any)}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker position={userLocation}>
            <Pin background="#4285F4" glyphColor="#fff" />
          </AdvancedMarker>
          <NearbySearch category={category} />
        </Map>
      </APIProvider>
    </div>
  );
}
