import React, { useRef, useEffect, useState } from 'react';
import { TranscriptionTurn } from '../types';

interface TranscriptionPanelProps {
  transcription: TranscriptionTurn[];
  liveTurn: { speaker: string | null; text: string };
}

const TranscriptionPanel: React.FC<TranscriptionPanelProps> = ({ transcription, liveTurn }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Efeito para rolar para a mensagem mais recente
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcription, liveTurn]);

  const getTurnStyles = (speaker: string) => {
    switch (speaker) {
      case 'Médico':
      case 'Assistente':
        return 'bg-blue-100 text-blue-900 rounded-bl-none items-start';
      case 'Paciente':
        return 'bg-slate-100 text-slate-800 rounded-br-none items-end';
      case 'Sistema':
        return 'bg-amber-100 text-amber-800 text-sm items-center';
      default:
        return 'bg-slate-50 text-slate-500 items-center';
    }
  };

  return (
    <div className="bg-surface rounded-xl shadow-md flex flex-col h-full max-h-[50vh] lg:max-h-none border border-border">
      <h2 className="text-lg font-semibold p-4 border-b border-border text-text-primary flex-shrink-0">
        Transcrição da Consulta
      </h2>
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {transcription.map((turn, index) => (
          <div
            key={index}
            className={`flex flex-col rounded-lg ${getTurnStyles(turn.speaker)}`}
          >
            <div
              className={`max-w-xl p-3 rounded-lg text-left transition-all duration-300`}
            >
              <p className="font-bold text-sm mb-1">{turn.speaker}</p>
              <p className="text-sm whitespace-pre-wrap">{turn.text}</p>
            </div>
          </div>
        ))}
        {liveTurn.text && liveTurn.speaker && (
          <div className={`flex flex-col rounded-lg opacity-70 ${getTurnStyles(liveTurn.speaker)}`}>
            <div className="max-w-xl p-3 rounded-lg text-left">
              <p className="font-bold text-sm mb-1">{liveTurn.speaker}</p>
              <p className="text-sm whitespace-pre-wrap">{liveTurn.text}█</p>
            </div>
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>
    </div>
  );
};

export default TranscriptionPanel;