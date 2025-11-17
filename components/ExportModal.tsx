import React, { useRef, useState } from 'react';
import { Anamnesis, DiagnosticHypothesis, TranscriptionTurn } from '../types';
import XMarkIcon from './icons/XMarkIcon';
import SpinnerIcon from './icons/SpinnerIcon';
import PrinterIcon from './icons/PrinterIcon';

declare const html2canvas: any;
declare const jspdf: any;

interface ExportModalProps {
  show: boolean;
  onClose: () => void;
  anamnesis: Anamnesis;
  transcription: TranscriptionTurn[];
  hypotheses: DiagnosticHypothesis[];
  anamnesisSections: { key: string; title: string; items: string[]; icon: React.ReactElement }[];
}

const ExportModal: React.FC<ExportModalProps> = ({ show, onClose, anamnesis, transcription, hypotheses, anamnesisSections }) => {
  const modalContentRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = () => {
    if (!modalContentRef.current) return;
    setIsExporting(true);

    html2canvas(modalContentRef.current, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
    }).then((canvas: any) => {
        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = jspdf;
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: 'a4',
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const ratio = canvasWidth / canvasHeight;
        const imgHeight = pdfWidth / ratio;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;
        }
        
        const patientName = anamnesis.identificacao[0]?.split(',')[0] || 'Paciente';
        const date = new Date().toLocaleDateString('pt-BR');
        pdf.save(`Relatorio_Anamnese_${patientName.replace(/\s/g, '_')}_${date}.pdf`);
        setIsExporting(false);
        onClose();
    }).catch((err: any) => {
        console.error("Error generating PDF:", err);
        setIsExporting(false);
    });
  };

  if (!show) {
    return null;
  }

  const transcriptionSummary = transcription
    .filter(t => t.speaker !== 'Sistema')
    .slice(0, 5) // Get first 5 turns for summary
    .map(turn => `${turn.speaker}: ${turn.text}`)
    .join('\n');

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-surface rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
        onClick={(e) => e.stopPropagation()}
        style={{ animationFillMode: 'forwards' }}
      >
        <header className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-surface rounded-t-2xl">
          <h2 className="text-xl font-semibold text-text-primary">Relatório da Consulta</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100">
            <XMarkIcon className="w-6 h-6 text-text-secondary" />
          </button>
        </header>

        <main className="flex-grow p-6 overflow-y-auto" ref={modalContentRef}>
            <div className="space-y-6">
                {/* Anamnesis Section */}
                <div>
                    <h3 className="text-lg font-bold text-primary mb-3 pb-1 border-b-2 border-primary/50">Anamnese Estruturada</h3>
                    <div className="space-y-3">
                        {anamnesisSections.filter(sec => sec.items.length > 0).map(section => (
                            <div key={section.key}>
                                <h4 className="font-semibold text-text-primary mb-1">{section.title}</h4>
                                <ul className="list-disc list-inside pl-2 space-y-0.5">
                                    {section.items.map((item, index) => (
                                        <li key={index} className="text-sm text-text-secondary">{item}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Diagnostic Hypotheses */}
                {hypotheses.length > 0 && (
                     <div>
                        <h3 className="text-lg font-bold text-primary mb-3 pb-1 border-b-2 border-primary/50">Hipóteses Diagnósticas</h3>
                        <div className="space-y-3">
                            {hypotheses.map((hyp, index) => (
                                <div key={index} className="p-3 border border-border/70 rounded-lg">
                                    <div className="flex justify-between items-baseline">
                                        <h4 className="font-semibold text-text-primary">{hyp.hipotese}</h4>
                                        <span className="font-bold text-lg text-primary">{hyp.probabilidade}%</span>
                                    </div>
                                    <p className="text-sm text-text-secondary italic mt-0.5">{hyp.justificativa}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Transcription Summary */}
                {transcription.length > 0 && (
                    <div>
                        <h3 className="text-lg font-bold text-primary mb-3 pb-1 border-b-2 border-primary/50">Resumo da Transcrição</h3>
                        <div className="bg-slate-50 p-3 rounded-lg max-h-48 overflow-hidden">
                            <p className="text-sm text-slate-600 whitespace-pre-wrap font-mono">{transcriptionSummary}...</p>
                        </div>
                    </div>
                )}
            </div>
             <style>{`
                @keyframes fade-in-scale {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .animate-fade-in-scale {
                    animation: fade-in-scale 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>
        </main>

        <footer className="flex justify-end items-center p-4 border-t border-border bg-slate-50 rounded-b-2xl">
            <button
                onClick={handleExportPDF}
                disabled={isExporting}
                className="bg-primary hover:bg-primary-hover text-white font-bold py-2 px-4 rounded-full flex items-center transition-colors duration-300 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isExporting ? <SpinnerIcon className="h-5 w-5 mr-2" /> : <PrinterIcon className="w-5 h-5 mr-2" />}
                {isExporting ? 'Exportando...' : 'Exportar para PDF'}
            </button>
        </footer>
      </div>
    </div>
  );
};

export default ExportModal;