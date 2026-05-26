// hooks/useGeolocation.ts
import { useState, useEffect } from 'react';

export interface GeolocationState {
  lat: number;
  lng: number;
  loading: boolean;
  error: string | null;
}

// Default to Tata Medical Center, New Town, Kolkata (TINT venue coordinates)
const DEFAULT_COORDS = {
  lat: 22.5802,
  lng: 88.4812
};

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    lat: DEFAULT_COORDS.lat,
    lng: DEFAULT_COORDS.lng,
    loading: true,
    error: null
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: 'Geolocation is not supported by your browser'
      }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          loading: false,
          error: null
        });
      },
      (error) => {
        console.warn(`Geolocation failed: ${error.message}. Defaulting to Tata Medical Center.`);
        setState({
          lat: DEFAULT_COORDS.lat,
          lng: DEFAULT_COORDS.lng,
          loading: false,
          error: error.message
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  }, []);

  return state;
}
