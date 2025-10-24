import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface LoadingMapAnimationProps {
  onCancel: () => void;
  message: string;
}

const LoadingMapAnimation: React.FC<LoadingMapAnimationProps> = ({ onCancel, message }) => {
  return (
    <div className="absolute inset-0 bg-gray-900 bg-opacity-90 backdrop-blur-sm flex flex-col items-center justify-center z-20 text-center p-4">
      <LoadingSpinner />
      <p className="mt-6 text-lg text-white font-semibold transition-opacity duration-500">{message}</p>
      <p className="mt-2 text-sm text-gray-300">This can take a moment, especially for long trips.</p>
      <button
        onClick={onCancel}
        className="mt-8 px-5 py-2.5 bg-red-600 text-white rounded-lg shadow-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-all duration-300 ease-in-out"
      >
        Cancel Trip Generation
      </button>
    </div>
  );
};

export default LoadingMapAnimation;