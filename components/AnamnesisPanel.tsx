import React, { useRef, useState, useEffect } from 'react';
import { Anamnesis, QuestionTree, QuestionNode, QuestionStatus, AnamnesisSectionKey, TranscriptionTurn, DiagnosticHypothesis } from '../types';
import SpinnerIcon from './icons/SpinnerIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';
import UserCircleIcon from './icons/UserCircleIcon';
import ChatBubbleLeftRightIcon from './icons/ChatBubbleLeftRightIcon';
import DocumentTextIcon from './icons/DocumentTextIcon';
import HeartIcon from './icons/HeartIcon';
import UsersIcon from './icons/UsersIcon';
import ClipboardListIcon from './icons/ClipboardListIcon';
import PillIcon from './icons/PillIcon';
import BeakerIcon from './icons/BeakerIcon';
import ClipboardDocumentCheckIcon from './icons/ClipboardDocumentCheckIcon';
import LoadingOverlay from './LoadingOverlay';
import MicIcon from './icons/MicIcon';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';
import TrashIcon from './icons/TrashIcon';
import PencilIcon from './icons/PencilIcon';
import CheckIcon from './icons/CheckIcon';
import XMarkIcon from './icons/XMarkIcon';
import PlusCircleIcon from './icons/PlusCircleIcon';
import PrinterIcon from './icons/PrinterIcon';
import ExportModal from './ExportModal';


interface AnamnesisPanelProps {
  anamnesis: Anamnesis;
  transcription: TranscriptionTurn[];
  diagnosticHypotheses: DiagnosticHypothesis[];
  questionTree: QuestionTree;
  isProcessing: boolean;
  onUpdateAnamnesisSection: (section: AnamnesisSectionKey, data: string[]) => void;
  onUpdateAnamnesisItem: (section: AnamnesisSectionKey, index: number, newText: string) => void;
  onAddAnamnesisItem: (section: AnamnesisSectionKey) => void;
  voiceNotes: Record<string, string>;
  isRecordingNote: boolean;
  recordingNoteSection: AnamnesisSectionKey | null;
  playingNoteKey: string | null;
  onStartRecordingNote: (section: AnamnesisSectionKey) => void;
  onStopRecordingNote: () => void;
  onDeleteVoiceNote: (section: AnamnesisSectionKey) => void;
  onPlayVoiceNote: (section: AnamnesisSectionKey, url: string) => void;
}

interface AccordionSectionProps {
  title: string;
  items: string[];
  // FIX: Changed icon type to one that accepts className to fix cloneElement error.
  icon: React.ReactElement<{ className?: string }>;
  defaultOpen?: boolean;
  anamnesisKey: AnamnesisSectionKey;
  isEditable?: boolean;
  onTextChange?: (text: string) => void;
  voiceNoteUrl?: string;
  isRecordingThisSection: boolean;
  isAnyRecording: boolean;
  isPlaying: boolean;
  onRecordClick: () => void;
  onPlayClick: () => void;
  onDeleteClick: () => void;
  editingItem: { section: AnamnesisSectionKey; index: number; text: string } | null;
  onStartEdit: (section: AnamnesisSectionKey, index: number, currentText: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onUpdateEditingText: (newText: string) => void;
  onAddItem: (section: AnamnesisSectionKey) => void;
}

const AccordionSection: React.FC<AccordionSectionProps> = ({ 
  title, items, icon, defaultOpen = false, 
  anamnesisKey, voiceNoteUrl, isRecordingThisSection, isAnyRecording, isPlaying,
  onRecordClick, onPlayClick, onDeleteClick, isEditable = false, onTextChange,
  editingItem, onStartEdit, onCancelEdit, onSaveEdit, onUpdateEditingText, onAddItem
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border last:border-b-0">
      <h3 id={`accordion-heading-${anamnesisKey}`}>
        <button
          type="button"
          className="flex items-center justify-between w-full p-4 font-medium text-left text-text-secondary hover:bg-blue-50 transition-colors duration-200"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls={`accordion-body-${anamnesisKey}`}
        >
          <span className="flex items-center text-text-primary">
            {React.cloneElement(icon, { className: 'h-6 w-6 text-secondary' })}
            <span className="ml-3">{title}</span>
          </span>
          <div className="flex items-center gap-2">
            {voiceNoteUrl && !isRecordingThisSection && (
              <>
                <button onClick={(e) => { e.stopPropagation(); onPlayClick(); }} className="p-1.5 rounded-full hover:bg-slate-200" aria-label={isPlaying ? "Pausar nota" : "Ouvir nota"}>
                  {isPlaying ? <PauseIcon className="w-5 h-5 text-primary" /> : <PlayIcon className="w-5 h-5 text-text-secondary" />}
                </button>
                <button onClick={(e) => { e.stopPropagation(); onDeleteClick(); }} className="p-1.5 rounded-full hover:bg-slate-200" aria-label="Excluir nota">
                  <TrashIcon className="w-5 h-5 text-danger" />
                </button>
              </>
            )}
            <button onClick={(e) => { e.stopPropagation(); onRecordClick(); }} disabled={isAnyRecording && !isRecordingThisSection} className="p-1.5 rounded-full hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed" aria-label={isRecordingThisSection ? "Parar gravação de nota" : "Gravar nota"}>
              {isRecordingThisSection ? (<div className="w-5 h-5 bg-danger rounded-full animate-pulse" />) : (<MicIcon className="w-5 h-5 text-text-secondary" />)}
            </button>
            <ChevronDownIcon className={`w-5 h-5 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>
      </h3>
      <div
        id={`accordion-body-${anamnesisKey}`}
        className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[1000px]' : 'max-h-0'}`}
        aria-labelledby={`accordion-heading-${anamnesisKey}`}
      >
        <div className="p-4 border-t border-border/50">
           {isEditable ? (
            <textarea
              className="w-full min-h-[6rem] p-2 border rounded-md border-border text-sm text-text-secondary focus:ring-1 focus:ring-primary focus:border-primary transition"
              placeholder="Insira os dados de identificação da paciente (nome, idade, etc.)..."
              value={items.join('\n')}
              onChange={(e) => onTextChange && onTextChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          ) : items.length > 0 ? (
            <ul className="space-y-2">
              {items.map((item, index) => {
                const isEditingThisItem = editingItem?.section === anamnesisKey && editingItem?.index === index;
                return (
                  <li key={index} className="flex items-start justify-between group text-sm text-text-secondary">
                    {isEditingThisItem ? (
                      <div className="flex-grow">
                        <textarea
                          value={editingItem.text}
                          onChange={(e) => onUpdateEditingText(e.target.value)}
                          className="w-full p-1.5 border rounded-md border-border focus:ring-1 focus:ring-primary focus:border-primary transition text-sm min-h-[4rem]"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSaveEdit(); }
                            if (e.key === 'Escape') { onCancelEdit(); }
                          }}
                        />
                        <div className="flex items-center gap-2 mt-1.5 justify-end">
                           <button onClick={onSaveEdit} className="p-1.5 rounded-full text-success hover:bg-green-100" aria-label="Salvar"><CheckIcon className="w-5 h-5"/></button>
                           <button onClick={onCancelEdit} className="p-1.5 rounded-full text-danger hover:bg-red-100" aria-label="Cancelar"><XMarkIcon className="w-5 h-5"/></button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="flex-grow py-1 pr-2 whitespace-pre-wrap">{item}</p>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                           <button onClick={() => onStartEdit(anamnesisKey, index, item)} className="p-1.5 rounded-full text-text-secondary hover:bg-slate-200" aria-label="Editar item"><PencilIcon className="w-5 h-5"/></button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 italic">Nenhuma informação mencionada.</p>
          )}

           {!isEditable && (
            <div className={`pt-4 ${items.length > 0 ? 'mt-4 border-t border-border/50' : 'mt-2'}`}>
              <button 
                onClick={() => onAddItem(anamnesisKey)} 
                className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
              >
                <PlusCircleIcon className="w-5 h-5" />
                Adicionar Item
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AnamnesisPanel: React.FC<AnamnesisPanelProps> = ({ 
  anamnesis, transcription, diagnosticHypotheses, questionTree, isProcessing, onUpdateAnamnesisSection,
  onUpdateAnamnesisItem, onAddAnamnesisItem,
  voiceNotes, isRecordingNote, recordingNoteSection, playingNoteKey,
  onStartRecordingNote, onStopRecordingNote, onDeleteVoiceNote, onPlayVoiceNote
}) => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{ section: AnamnesisSectionKey; index: number; text: string } | null>(null);

  const handleStartEdit = (section: AnamnesisSectionKey, index: number, currentText: string) => {
    setEditingItem({ section, index, text: currentText });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
  };
  
  const handleSaveEdit = () => {
    if (editingItem) {
      onUpdateAnamnesisItem(editingItem.section, editingItem.index, editingItem.text);
      setEditingItem(null);
    }
  };

  const handleUpdateEditingText = (newText: string) => {
    if (editingItem) {
      setEditingItem(prev => (prev ? { ...prev, text: newText } : null));
    }
  };

  const handleAddItem = (section: AnamnesisSectionKey) => {
    const newIndex = anamnesis[section].length;
    onAddAnamnesisItem(section);
    setEditingItem({ section, index: newIndex, text: '' });
  };


  const calculateProgress = () => {
    if (!questionTree?.tree || questionTree.tree.length === 0) return 0;
    let total = 0;
    let answered = 0;
    const traverse = (nodes: QuestionNode[]) => {
      nodes.forEach(node => {
        total++;
        if (node.status === QuestionStatus.RESPONDIDO) answered++;
        if (node.children) traverse(node.children);
      });
    };
    traverse(questionTree.tree);
    return total === 0 ? 0 : Math.round((answered / total) * 100);
  };
  const progress = calculateProgress();


  const sections: { key: AnamnesisSectionKey; title: string; items: string[]; icon: React.ReactElement; }[] = [
    { key: 'identificacao', title: 'Identificação da Paciente', items: anamnesis.identificacao, icon: <UserCircleIcon /> },
    { key: 'queixaPrincipal', title: 'Queixa Principal (QP)', items: anamnesis.queixaPrincipal, icon: <ChatBubbleLeftRightIcon /> },
    { key: 'historiaDoencaAtual', title: 'História da Doença Atual (HDA)', items: anamnesis.historiaDoencaAtual, icon: <DocumentTextIcon /> },
    { key: 'antecedentesGinecologicos', title: 'Antecedentes Ginecológicos', items: anamnesis.antecedentesGinecologicos, icon: <HeartIcon /> },
    { key: 'antecedentesObstetricos', title: 'Antecedentes Obstétricos', items: anamnesis.antecedentesObstetricos, icon: <HeartIcon /> },
    { key: 'historiaSexualReprodutiva', title: 'História Sexual e Reprodutiva', items: anamnesis.historiaSexualReprodutiva, icon: <UsersIcon /> },
    { key: 'historicoISTs', title: 'Histórico de ISTs', items: anamnesis.historicoISTs, icon: <HeartIcon /> },
    { key: 'habitosDeVida', title: 'Hábitos de Vida', items: anamnesis.habitosDeVida, icon: <ClipboardListIcon /> },
    { key: 'medicacoesAlergias', title: 'Medicações e Alergias', items: anamnesis.medicacoesAlergias, icon: <PillIcon /> },
    { key: 'antecedentesPessoaisFamiliares', title: 'Antecedentes Pessoais e Familiares', items: anamnesis.antecedentesPessoaisFamiliares, icon: <HeartIcon /> },
    { key: 'examesMencionados', title: 'Exames Mencionados', items: anamnesis.examesMencionados, icon: <BeakerIcon /> },
    { key: 'observacoesClinicas', title: 'Observações Clínicas', items: anamnesis.observacoesClinicas, icon: <ClipboardDocumentCheckIcon /> },
  ];
  
  return (
    <>
      <div className="bg-surface rounded-xl shadow-md flex flex-col h-full relative border border-border">
        {isProcessing && <LoadingOverlay message="Atualizando anamnese..." />}
        <div className="flex justify-between items-center p-4 border-b border-border">
          <h2 className="text-xl font-semibold text-text-primary">
            Anamnese Estruturada
          </h2>
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="p-1.5 rounded-full text-text-secondary hover:bg-slate-200 hover:text-text-primary transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Pré-visualizar e Exportar"
            title="Pré-visualizar e Exportar"
          >
            <PrinterIcon />
          </button>
        </div>

        <div className="p-4 border-b border-border">
            <div className="w-full bg-slate-200 rounded-full h-2.5">
                <div 
                  className="bg-success h-2.5 rounded-full transition-all duration-500" 
                  style={{width: `${progress}%`}}
                ></div>
            </div>
            <p className="text-right text-sm text-text-secondary mt-1.5 font-medium">{progress}% Completo</p>
        </div>

        <div className="flex-grow overflow-y-auto">
          <div>
            {sections.map((section, index) => (
              <AccordionSection 
                  key={section.key} 
                  title={section.title} 
                  items={section.items} 
                  icon={section.icon}
                  defaultOpen={index < 2}
                  anamnesisKey={section.key}
                  isEditable={section.key === 'identificacao'}
                  onTextChange={
                    section.key === 'identificacao'
                      ? (text) => onUpdateAnamnesisSection('identificacao', text.split('\n'))
                      : undefined
                  }
                  voiceNoteUrl={voiceNotes[section.key]}
                  isRecordingThisSection={isRecordingNote && recordingNoteSection === section.key}
                  isAnyRecording={isRecordingNote}
                  isPlaying={playingNoteKey === section.key}
                  onRecordClick={() => {
                    if (isRecordingNote && recordingNoteSection === section.key) {
                      onStopRecordingNote();
                    } else if (!isRecordingNote) {
                      onStartRecordingNote(section.key);
                    }
                  }}
                  onPlayClick={() => onPlayVoiceNote(section.key, voiceNotes[section.key])}
                  onDeleteClick={() => onDeleteVoiceNote(section.key)}
                  editingItem={editingItem}
                  onStartEdit={handleStartEdit}
                  onCancelEdit={handleCancelEdit}
                  onSaveEdit={handleSaveEdit}
                  onUpdateEditingText={handleUpdateEditingText}
                  onAddItem={handleAddItem}
              />
            ))}
          </div>
        </div>
      </div>
      
      <ExportModal
        show={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        anamnesis={anamnesis}
        transcription={transcription}
        hypotheses={diagnosticHypotheses}
        anamnesisSections={sections}
      />
    </>
  );
};

export default AnamnesisPanel;