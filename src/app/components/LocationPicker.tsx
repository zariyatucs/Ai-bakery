import { useState, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { MapPin, Navigation } from 'lucide-react';
import { Label } from './ui/label';

interface LocationPickerProps {
  onLocationSelect: (location: { address: string; latitude: number; longitude: number }) => void;
  initialAddress?: string;
  initialLatitude?: number;
  initialLongitude?: number;
}

const containerStyle = {
  width: '100%',
  height: '400px'
};

const defaultCenter = {
  lat: 9.0820, // Nigeria center (approximately Abuja)
  lng: 8.6753
};

export const LocationPicker = ({ 
  onLocationSelect, 
  initialAddress = '',
  initialLatitude,
  initialLongitude 
}: LocationPickerProps) => {
  const [address, setAddress] = useState(initialAddress);
  const [markerPosition, setMarkerPosition] = useState(
    initialLatitude && initialLongitude 
      ? { lat: initialLatitude, lng: initialLongitude }
      : null
  );
  const [mapCenter, setMapCenter] = useState(
    initialLatitude && initialLongitude 
      ? { lat: initialLatitude, lng: initialLongitude }
      : defaultCenter
  );

  // Note: Replace with your actual Google Maps API key
  // You can get one from https://console.cloud.google.com/
  const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

  const handleMapClick = useCallback((event: google.maps.MapMouseEvent) => {
    if (event.latLng) {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();
      
      setMarkerPosition({ lat, lng });
      
      // Reverse geocode to get address
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const formattedAddress = results[0].formatted_address;
          setAddress(formattedAddress);
          onLocationSelect({
            address: formattedAddress,
            latitude: lat,
            longitude: lng
          });
        }
      });
    }
  }, [onLocationSelect]);

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          setMarkerPosition({ lat, lng });
          setMapCenter({ lat, lng });
          
          // Reverse geocode
          const geocoder = new google.maps.Geocoder();
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === 'OK' && results && results[0]) {
              const formattedAddress = results[0].formatted_address;
              setAddress(formattedAddress);
              onLocationSelect({
                address: formattedAddress,
                latitude: lat,
                longitude: lng
              });
            }
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your current location. Please select a location on the map.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAddress = e.target.value;
    setAddress(newAddress);
    
    // Update location data even if map isn't used
    if (markerPosition) {
      onLocationSelect({
        address: newAddress,
        latitude: markerPosition.lat,
        longitude: markerPosition.lng
      });
    }
  };

  // Fallback UI if Google Maps API key is not configured
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
    return (
      <div className="space-y-4">
        <div>
          <Label htmlFor="address">Delivery Address</Label>
          <div className="relative mt-1">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="address"
              type="text"
              placeholder="Enter your full delivery address"
              value={address}
              onChange={handleAddressChange}
              className="pl-10"
              required
            />
          </div>
        </div>
        
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            <strong>Note:</strong> Google Maps integration requires an API key. 
            For now, please enter your address manually. GPS coordinates will be captured when available.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleUseCurrentLocation}
          className="w-full gap-2"
        >
          <Navigation className="w-4 h-4" />
          Use Current Location
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="address">Delivery Address</Label>
        <div className="relative mt-1">
          <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            id="address"
            type="text"
            placeholder="Click on map or enter address"
            value={address}
            onChange={handleAddressChange}
            className="pl-10"
            required
          />
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={handleUseCurrentLocation}
        className="w-full gap-2"
      >
        <Navigation className="w-4 h-4" />
        Use Current Location
      </Button>

      <div className="rounded-lg overflow-hidden border-2 border-gray-200">
        <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={mapCenter}
            zoom={markerPosition ? 15 : 6}
            onClick={handleMapClick}
          >
            {markerPosition && (
              <Marker 
                position={markerPosition}
                draggable={true}
                onDragEnd={handleMapClick}
              />
            )}
          </GoogleMap>
        </LoadScript>
      </div>

      <p className="text-sm text-gray-500">
        Click on the map to set your delivery location, or use the "Use Current Location" button
      </p>
    </div>
  );
};
