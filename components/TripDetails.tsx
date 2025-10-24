import React, { useState } from 'react';
import { TripData } from '../types';
import GoogleMapsIcon from './icons/GoogleMapsIcon';
import WazeIcon from './icons/WazeIcon';
import ShareIcon from './icons/ShareIcon';
import ShareModal from './ShareModal';

interface TripDetailsProps {
  tripData: TripData;
  start?: string;
  destination?: string;
}

const TripDetails: React.FC<TripDetailsProps> = ({ tripData, start, destination }) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  if (!tripData || tripData.stops.length === 0) {
    return null;
  }

  const handleOpenGoogleMaps = () => {
    if (!start || !destination) return;
    const waypoints = tripData.stops.map(stop => `${stop.location.lat},${stop.location.lng}`).join('|');
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(start)}&destination=${encodeURIComponent(destination)}&waypoints=${waypoints}&travelmode=driving`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenWaze = () => {
    if (!destination) return;
    const url = `https://waze.com/ul?q=${encodeURIComponent(destination)}&navigate=yes`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenStopInMaps = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenStopInWaze = (lat: number, lng: number) => {
    const url = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
    <div className="mt-8">
      <div className="mb-6 p-4 bg-gray-800 border border-gray-700 rounded-lg">
        <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-white">Route Options</h3>
            <button
                onClick={() => setIsShareModalOpen(true)}
                className="inline-flex items-center justify-center p-2 border border-transparent text-sm font-medium rounded-md text-indigo-300 bg-gray-700 hover:bg-gray-600 transition-colors"
                aria-label="Share or export this trip"
            >
                <ShareIcon className="h-5 w-5" />
            </button>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleOpenGoogleMaps}
            disabled={!start || !destination}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          >
            <GoogleMapsIcon className="h-5 w-5 mr-2" />
            Google Maps
          </button>
          <button
            onClick={handleOpenWaze}
            disabled={!destination}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          >
            <WazeIcon className="h-5 w-5 mr-2" />
            Waze
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">Note: Waze navigates to the final destination. For multi-stop routes, use Google Maps.</p>
      </div>

      <h2 className="text-xl font-bold text-white mb-4">Your Stops</h2>
      <div className="space-y-4">
        {tripData.stops.map((stop, index) => (
          <div key={index} className="p-4 bg-gray-800 rounded-lg border border-gray-700">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white">
                {index + 1}
              </div>
              <div className="flex-grow">
                <h3 className="font-semibold text-indigo-300">{stop.name}</h3>
                <p className="text-sm text-gray-400 mt-1">{stop.description}</p>
                <div className="mt-4 flex items-center space-x-3">
                   <button 
                      onClick={() => handleOpenStopInMaps(stop.location.lat, stop.location.lng)} 
                      className="inline-flex items-center justify-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                      aria-label={`Get directions to ${stop.name} in Google Maps`}>
                      <GoogleMapsIcon className="h-4 w-4 mr-1.5" />
                      Maps
                   </button>
                   <button 
                      onClick={() => handleOpenStopInWaze(stop.location.lat, stop.location.lng)}
                      className="inline-flex items-center justify-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 transition-colors"
                      aria-label={`Get directions to ${stop.name} in Waze`}>
                      <WazeIcon className="h-4 w-4 mr-1.5" />
                      Waze
                   </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
    
    {isShareModalOpen && (
        <ShareModal 
            tripData={tripData} 
            start={start} 
            destination={destination}
            onClose={() => setIsShareModalOpen(false)} 
        />
    )}
    </>
  );
};

export default TripDetails;