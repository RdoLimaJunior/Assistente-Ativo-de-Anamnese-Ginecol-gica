
import React from 'react';
import MicIcon from './icons/MicIcon';
import StopIcon from './icons/StopIcon';
import SpinnerIcon from './icons/SpinnerIcon';

interface HeaderProps {
  isListening: boolean;
  isRecordingNote?: boolean;
  statusMessage: string;
  elapsedTime: number;
  onStart: () => void;
  onStop: () => void;
}

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
};

const Header: React.FC<HeaderProps> = ({ isListening, isRecordingNote, statusMessage, elapsedTime, onStart, onStop }) => {
  return (
    <header className="bg-surface p-4 shadow-sm flex justify-between items-center z-10 border-b border-border sticky top-0">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">
            Assistente de Anamnese
          </h1>
          <p className="text-sm text-text-secondary flex items-center mt-1">
            {(isListening || isRecordingNote) && <span className={`w-2 h-2 ${isRecordingNote ? 'bg-info' : 'bg-danger'} rounded-full mr-2 animate-pulse`}></span>}
            {statusMessage}
          </p>
        </div>
        {isListening && (
            <div className="bg-blue-100 text-blue-900 font-mono text-sm font-semibold px-3 py-1 rounded-md">
              {formatTime(elapsedTime)}
            </div>
        )}
      </div>
      <div className="flex items-center space-x-4">
        {isListening ? (
          <button
            onClick={onStop}
            className="bg-danger hover:bg-red-700 text-white font-bold py-2 px-4 rounded-full flex items-center transition-colors duration-300 shadow-sm"
            aria-label="Parar gravação"
          >
            <StopIcon />
            <span className="ml-2 hidden md:inline">Parar</span>
          </button>
        ) : (
          <button
            onClick={onStart}
            className="bg-primary hover:bg-primary-hover text-white font-bold py-2 px-4 rounded-full flex items-center transition-colors duration-300 shadow-sm"
            aria-label="Iniciar gravação"
          >
            <MicIcon />
            <span className="ml-2 hidden md:inline">Iniciar</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;