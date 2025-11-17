import React from 'react';
import SpinnerIcon from './icons/SpinnerIcon';

const LoadingOverlay: React.FC<{ message?: string }> = ({ message = 'Analisando diálogo...' }) => (
  <div className="absolute inset-0 bg-surface/80 backdrop-blur-sm flex flex-col items-center justify-center z-20 rounded-lg">
    <SpinnerIcon className="h-10 w-10" />
    <p className="text-text-secondary mt-3 text-sm font-medium animate-pulse">{message}</p>
  </div>
);

export default LoadingOverlay;