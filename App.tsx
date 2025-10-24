import React, { useState, useCallback, useEffect, useRef } from 'react';
import TripForm from './components/TripForm';
import MapDisplay from './components/MapDisplay';
import { TripData } from './types';
import { generateTrip } from './services/geminiService';
import LoadingMapAnimation from './components/LoadingMapAnimation';
import TripDetails from './components/TripDetails';

interface TripQuery {
  start: string;
  destination: string;
}

const App: React.FC = () => {
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentQuery, setCurrentQuery] = useState<TripQuery | null>(null);
  const [formKey, setFormKey] = useState(0); // Key to force-reset the form
  const [loadingMessage, setLoadingMessage] = useState('Generating your scenic route...');
  const generationCancelled = useRef(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tripParam = urlParams.get('trip');

    if (tripParam) {
      try {
        const decodedString = atob(decodeURIComponent(tripParam));
        const sharedData = JSON.parse(decodedString);
        if (sharedData.tripData && sharedData.start && sharedData.destination) {
          setTripData(sharedData.tripData);
          setCurrentQuery({ start: sharedData.start, destination: sharedData.destination });
        }
      } catch (e) {
        console.error("Failed to parse trip data from URL", e);
        setError("The shared trip link is invalid or corrupted.");
      } finally {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  const handleFormSubmit = useCallback(async (start: string, destination: string, stops: number) => {
    generationCancelled.current = false;
    setIsLoading(true);
    setError(null);
    setTripData(null);
    setCurrentQuery({ start, destination });
    setLoadingMessage('Preparing your adventure...');

    try {
      const onProgress = (message: string) => {
        if (!generationCancelled.current) {
          setLoadingMessage(message);
        }
      };
      const data = await generateTrip(start, destination, stops, onProgress);
      if (!generationCancelled.current) {
        setTripData(data);
      }
    } catch (err) {
      if (!generationCancelled.current) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        console.error(err);
      }
    } finally {
      if (!generationCancelled.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const handleCancel = () => {
    generationCancelled.current = true;
    setIsLoading(false);
    setError(null);
    setTripData(null);
    setCurrentQuery(null);
    setFormKey(prevKey => prevKey + 1); // Reset form by changing its key
  };

  return (
    <div className="relative h-screen w-screen bg-gray-900 text-white flex flex-col md:flex-row overflow-hidden">
      <div className="w-full md:w-96 lg:w-1/4 p-6 bg-gray-900 z-10 shadow-2xl h-1/2 md:h-full flex flex-col">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3 mb-6 flex-shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v11.494m-9-5.747h18" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19.5v-15a2.25 2.25 0 012.25-2.25h1.5A2.25 2.25 0 0115 4.5v15" />
          </svg>
          AI Scenic Route Planner
        </h1>
        
        <div className="flex-grow overflow-y-auto -mr-4 pr-4">
          <TripForm key={formKey} onSubmit={handleFormSubmit} isLoading={isLoading} />
          {error && (
            <div className="mt-4 p-3 bg-red-800 border border-red-600 rounded-lg text-white">
              <p className="font-semibold">Error:</p>
              <p>{error}</p>
            </div>
          )}
          {tripData && !isLoading && <TripDetails tripData={tripData} start={currentQuery?.start} destination={currentQuery?.destination} />}
        </div>
      </div>

      <div className="flex-1 h-1/2 md:h-full relative">
        {isLoading && <LoadingMapAnimation onCancel={handleCancel} message={loadingMessage} />}
        
        <div className={`h-full w-full ${isLoading ? 'opacity-0' : 'opacity-100 transition-opacity duration-500'}`}>
            <MapDisplay tripData={tripData} />
        </div>

        {!tripData && !isLoading && (
           <div className="absolute inset-0 bg-gray-800 flex items-center justify-center z-10 pointer-events-none">
             <div className="text-center text-gray-400">
               <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m-6 13v-1.586a1 1 0 01.447-.894L15 14m-6-7v1.586a1 1 0 00.447.894L15 10" />
               </svg>
               <h2 className="mt-2 text-2xl font-semibold">Your Adventure Awaits</h2>
               <p className="mt-1">Enter your details to plan a trip.</p>
             </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default App;