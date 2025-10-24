import React, { useState } from 'react';
import useGeolocation from '../hooks/useGeolocation';
import LocationMarkerIcon from './icons/LocationMarkerIcon';
import MapPinIcon from './icons/MapPinIcon';
import AutocompleteInput from './AutocompleteInput';
import { LocationState, LocationSuggestion } from '../types';

interface TripFormProps {
  onSubmit: (start: string, destination: string, stops: number) => void;
  isLoading: boolean;
}

const TripForm: React.FC<TripFormProps> = ({ onSubmit, isLoading }) => {
  const [start, setStart] = useState<LocationState>({ text: '', coords: null });
  const [destination, setDestination] = useState<LocationState>({ text: '', coords: null });
  const [stops, setStops] = useState(3);
  const { getCurrentLocation, isLoading: isGeolocating, error: geoError } = useGeolocation();

  const handleUseLocation = async () => {
    const location = await getCurrentLocation();
    if (location) {
      const coordsText = `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
      setStart({
        text: coordsText,
        coords: { lat: location.latitude, lng: location.longitude }
      });
    }
  };

  const handleStartSelect = (suggestion: LocationSuggestion) => {
    setStart({
      text: suggestion.display_name,
      coords: { lat: parseFloat(suggestion.lat), lng: parseFloat(suggestion.lon) }
    });
  };
  
  const handleDestinationSelect = (suggestion: LocationSuggestion) => {
    setDestination({
      text: suggestion.display_name,
      coords: { lat: parseFloat(suggestion.lat), lng: parseFloat(suggestion.lon) }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (start.text && destination.text) {
      // Use coordinates string if available for better accuracy, otherwise use the text
      const startValue = start.coords ? `${start.coords.lat},${start.coords.lng}` : start.text;
      const destinationValue = destination.coords ? `${destination.coords.lat},${destination.coords.lng}` : destination.text;
      onSubmit(startValue, destinationValue, stops);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="start" className="block text-sm font-medium text-gray-300">
          Starting Location
        </label>
        <AutocompleteInput
          id="start"
          value={start.text}
          onChange={(text) => setStart({ text, coords: null })}
          onSelect={handleStartSelect}
          placeholder="e.g., San Francisco, CA"
          icon={<LocationMarkerIcon className="h-5 w-5 text-gray-400" />}
          disabled={isLoading}
        />
        <button
          type="button"
          onClick={handleUseLocation}
          disabled={isGeolocating || isLoading}
          className="mt-2 w-full inline-flex items-center justify-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-indigo-200 bg-indigo-900 hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isGeolocating ? 'Getting location...' : 'Use My Current Location'}
        </button>
        {geoError && <p className="mt-1 text-xs text-red-400">{geoError}</p>}
      </div>

      <div>
        <label htmlFor="destination" className="block text-sm font-medium text-gray-300">
          Destination
        </label>
         <AutocompleteInput
          id="destination"
          value={destination.text}
          onChange={(text) => setDestination({ text, coords: null })}
          onSelect={handleDestinationSelect}
          placeholder="e.g., Los Angeles, CA"
          icon={<MapPinIcon className="h-5 w-5 text-gray-400" />}
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="stops" className="block text-sm font-medium text-gray-300">
          Number of Interesting Stops
        </label>
        <div className="mt-1 flex items-center space-x-4">
          <input
            type="range"
            id="stops"
            min="1"
            max="10"
            value={stops}
            onChange={(e) => setStops(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          />
          <span className="text-indigo-300 font-semibold bg-gray-700 px-3 py-1 rounded-md">{stops}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !start.text || !destination.text}
        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 disabled:bg-indigo-800 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Generating...' : 'Generate Trip'}
      </button>
    </form>
  );
};

export default TripForm;