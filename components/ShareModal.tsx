import React, { useState, useCallback } from 'react';
import { TripData } from '../types';
import { exportToGPX, exportToKML } from '../utils/export';
import LinkIcon from './icons/LinkIcon';
import FileDownloadIcon from './icons/FileDownloadIcon';

interface ShareModalProps {
  tripData: TripData;
  start?: string;
  destination?: string;
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ tripData, start, destination, onClose }) => {
  const [copyButtonText, setCopyButtonText] = useState('Copy Link');

  const handleCopyLink = useCallback(() => {
    if (!start || !destination) return;

    const dataToShare = {
      tripData,
      start,
      destination
    };
    const jsonString = JSON.stringify(dataToShare);
    const base64String = btoa(jsonString);
    const url = `${window.location.origin}${window.location.pathname}?trip=${encodeURIComponent(base64String)}`;

    navigator.clipboard.writeText(url).then(() => {
      setCopyButtonText('Copied!');
      setTimeout(() => setCopyButtonText('Copy Link'), 2000);
    }).catch(err => {
      console.error('Failed to copy link: ', err);
      setCopyButtonText('Failed to copy');
      setTimeout(() => setCopyButtonText('Copy Link'), 2000);
    });
  }, [tripData, start, destination]);

  const handleDownload = (format: 'gpx' | 'kml') => {
    const filename = `scenic-route-${Date.now()}.${format}`;
    let content = '';
    let mimeType = '';

    if (format === 'gpx') {
      content = exportToGPX(tripData, start || 'Start', destination || 'Destination');
      mimeType = 'application/gpx+xml';
    } else {
      content = exportToKML(tripData, start || 'Start', destination || 'Destination');
      mimeType = 'application/vnd.google-earth.kml+xml';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-gray-800 rounded-lg shadow-2xl p-6 w-full max-w-md text-white border border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Share & Export Trip</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-300">Share a link to this route</label>
            <div className="mt-1 flex rounded-md shadow-sm">
               <button
                onClick={handleCopyLink}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
                >
                <LinkIcon className="h-5 w-5 mr-2" />
                {copyButtonText}
               </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-300">Download route file</label>
            <div className="mt-1 grid grid-cols-2 gap-3">
               <button
                onClick={() => handleDownload('gpx')}
                className="inline-flex items-center justify-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 transition-colors"
                >
                 <FileDownloadIcon className="h-5 w-5 mr-2" />
                 Download GPX
               </button>
                <button
                onClick={() => handleDownload('kml')}
                className="inline-flex items-center justify-center px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 transition-colors"
                >
                 <FileDownloadIcon className="h-5 w-5 mr-2" />
                 Download KML
               </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">Use GPX for Garmin/most GPS devices. Use KML for Google Earth.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
