
import React from 'react';
import { DiagnosticHypothesis } from '../types';
import LoadingOverlay from './LoadingOverlay';
import MagnifyingGlassCircleIcon from './icons/MagnifyingGlassCircleIcon';

interface DiagnosticHypothesesPanelProps {
  hypotheses: DiagnosticHypothesis[];
  isProcessing: boolean;
}

const getConfidenceColor = (level: 'Alto' | 'Médio' | 'Baixo') => {
  switch (level) {
    case 'Alto':
      return 'text-success';
    // FIX: Corrected typo from 'Média' to 'Médio' to match the type definition.
    case 'Médio':
      return 'text-warning';
    case 'Baixo':
      return 'text-danger';
    default:
      return 'text-text-secondary';
  }
};

const DiagnosticHypothesesPanel: React.FC<DiagnosticHypothesesPanelProps> = ({ hypotheses, isProcessing }) => {
  return (
    <div className="bg-surface rounded-xl shadow-md flex flex-col h-full relative border border-border">
      {isProcessing && <LoadingOverlay message="Calculando probabilidades..." />}
      <h2 className="text-xl font-semibold p-4 border-b border-border text-text-primary flex items-center gap-3">
        <MagnifyingGlassCircleIcon className="h-6 w-6 text-secondary" />
        Hipóteses Diagnósticas
      </h2>
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {hypotheses.length > 0 ? (
          hypotheses.map((item, index) => (
            <div key={index} className="border border-border rounded-lg p-3 transition-shadow hover:shadow-sm">
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-bold text-text-primary">{item.hipotese}</h3>
                <span className="text-lg font-bold text-primary">{item.probabilidade}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 mb-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${item.probabilidade}%`, transition: 'width 0.5s ease-in-out' }}
                ></div>
              </div>
              <p className="text-sm text-text-secondary mb-2">{item.justificativa}</p>
              <div className="text-xs text-slate-500 flex justify-between items-center">
                <span className={`font-semibold ${getConfidenceColor(item.nivelConfianca)}`}>
                  Confiança: {item.nivelConfianca}
                </span>
                <span className="font-medium">
                  Fonte: {item.fonteDados}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
             <MagnifyingGlassCircleIcon className="w-10 h-10 text-slate-300 mb-2" />
             <p className="text-sm text-slate-500 italic">As hipóteses diagnósticas aparecerão aqui após a análise da consulta.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiagnosticHypothesesPanel;