

import React from 'react';
import Header from './components/Header';
import TranscriptionPanel from './components/TranscriptionPanel';
import AnamnesisPanel from './components/AnamnesisPanel';
import QuestionTreePanel from './components/QuestionTreePanel';
import useAnamnesisAssistant from './hooks/useAnamnesisAssistant';
import DiagnosticHypothesesPanel from './components/DiagnosticHypothesesPanel';
import ClinicalAlertsBar from './components/ClinicalAlertsBar';

export default function App() {
  const {
    isListening,
    isProcessing,
    statusMessage,
    transcription,
    liveTurn,
    anamnesis,
    questionTree,
    diagnosticHypotheses,
    clinicalAlerts,
    elapsedTime,
    startListening,
    stopListening,
    updateAnamnesisSection,
    updateAnamnesisItem,
    addAnamnesisItem,
    // Voice Notes Props
    voiceNotes,
    isRecordingNote,
    recordingNoteSection,
    playingNoteKey,
    startRecordingNote,
    stopRecordingNote,
    deleteVoiceNote,
    playVoiceNote,
  } = useAnamnesisAssistant();

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans flex flex-col">
      <Header
        isListening={isListening}
        statusMessage={statusMessage}
        elapsedTime={elapsedTime}
        onStart={startListening}
        onStop={stopListening}
        isRecordingNote={isRecordingNote}
      />
      <div className="px-4 md:px-6 lg:px-8 pt-4">
        <ClinicalAlertsBar alerts={clinicalAlerts} isProcessing={isProcessing} />
      </div>
      <main className="flex-grow p-4 md:p-6 lg:p-8 pt-2 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 overflow-hidden">
        {/* Coluna Esquerda */}
        <div className="grid grid-rows-2 gap-6 lg:gap-8 h-full overflow-hidden">
          <TranscriptionPanel transcription={transcription} liveTurn={liveTurn} />
          <QuestionTreePanel tree={questionTree} isProcessing={isProcessing} />
        </div>

        {/* Coluna Direita */}
        <div className="grid grid-rows-2 gap-6 lg:gap-8 h-full overflow-hidden">
           <AnamnesisPanel 
            anamnesis={anamnesis} 
            transcription={transcription}
            diagnosticHypotheses={diagnosticHypotheses}
            questionTree={questionTree} 
            isProcessing={isProcessing}
            onUpdateAnamnesisSection={updateAnamnesisSection}
            onUpdateAnamnesisItem={updateAnamnesisItem}
            onAddAnamnesisItem={addAnamnesisItem}
            voiceNotes={voiceNotes}
            isRecordingNote={isRecordingNote}
            recordingNoteSection={recordingNoteSection}
            playingNoteKey={playingNoteKey}
            onStartRecordingNote={startRecordingNote}
            onStopRecordingNote={stopRecordingNote}
            onDeleteVoiceNote={deleteVoiceNote}
            onPlayVoiceNote={playVoiceNote}
          />
          <DiagnosticHypothesesPanel hypotheses={diagnosticHypotheses} isProcessing={isProcessing} />
        </div>
      </main>
    </div>
  );
}