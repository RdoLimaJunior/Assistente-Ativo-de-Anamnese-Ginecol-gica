

import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob as GenaiBlob } from '@google/genai';
import { Anamnesis, TranscriptionTurn, QuestionTree, AnamnesisSectionKey, DiagnosticHypothesis, ClinicalAlert } from '../types';
import { extractAnamnesisFromText, generateQuestionTree, generateDiagnosticHypotheses, generateClinicalAlerts } from '../services/geminiService';
import { createPcmBlob, decode, decodeAudioData } from '../utils/audio';

const INITIAL_ANAMNESIS: Anamnesis = {
    identificacao: [], queixaPrincipal: [], historiaDoencaAtual: [], antecedentesGinecologicos: [],
    antecedentesObstetricos: [], historiaSexualReprodutiva: [], historicoISTs: [], habitosDeVida: [],
    medicacoesAlergias: [], antecedentesPessoaisFamiliares: [], examesMencionados: [], observacoesClinicas: [],
};

const INITIAL_QUESTION_TREE: QuestionTree = { tree: [], suggestions: [] };
const INITIAL_DIAGNOSTIC_HYPOTHESES: DiagnosticHypothesis[] = [];
const INITIAL_CLINICAL_ALERTS: ClinicalAlert[] = [];

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const useAnamnesisAssistant = () => {
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusMessage, setStatusMessage] = useState('Pronto para iniciar a consulta.');
    const [transcription, setTranscription] = useState<TranscriptionTurn[]>([]);
    const [liveTurn, setLiveTurn] = useState<{ speaker: string | null; text: string }>({ speaker: null, text: '' });
    const [anamnesis, setAnamnesis] = useState<Anamnesis>(INITIAL_ANAMNESIS);
    const [questionTree, setQuestionTree] = useState<QuestionTree>(INITIAL_QUESTION_TREE);
    const [diagnosticHypotheses, setDiagnosticHypotheses] = useState<DiagnosticHypothesis[]>(INITIAL_DIAGNOSTIC_HYPOTHESES);
    const [clinicalAlerts, setClinicalAlerts] = useState<ClinicalAlert[]>(INITIAL_CLINICAL_ALERTS);
    const [elapsedTime, setElapsedTime] = useState(0);
    
    // Voice Notes State
    const [voiceNotes, setVoiceNotes] = useState<Record<string, string>>({});
    const [isRecordingNote, setIsRecordingNote] = useState(false);
    const [recordingNoteSection, setRecordingNoteSection] = useState<AnamnesisSectionKey | null>(null);
    const [playingNoteKey, setPlayingNoteKey] = useState<string | null>(null);

    const timerIntervalRef = useRef<number | null>(null);

    // Live API refs
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const audioPlaybackQueue = useRef<(() => Promise<void>)[]>([]);
    const isPlayingAudio = useRef(false);
    const currentInputTranscriptionRef = useRef('');
    const currentOutputTranscriptionRef = useRef('');

    // Voice Notes Refs
    const noteMediaRecorderRef = useRef<MediaRecorder | null>(null);
    const noteAudioChunksRef = useRef<Blob[]>([]);
    const noteAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
    
    const resetState = () => {
        setTranscription([]);
        setAnamnesis(INITIAL_ANAMNESIS);
        setQuestionTree(INITIAL_QUESTION_TREE);
        setDiagnosticHypotheses(INITIAL_DIAGNOSTIC_HYPOTHESES);
        setClinicalAlerts(INITIAL_CLINICAL_ALERTS);
        setElapsedTime(0);
        setLiveTurn({ speaker: null, text: '' });
        
        Object.values(voiceNotes).forEach(URL.revokeObjectURL);
        setVoiceNotes({});
        if (isRecordingNote) noteMediaRecorderRef.current?.stop();
        setIsRecordingNote(false);
        setRecordingNoteSection(null);
        if(playingNoteKey) {
            noteAudioPlayerRef.current?.pause();
            setPlayingNoteKey(null);
        }
    };

    const playNextAudio = useCallback(async () => {
        if (isPlayingAudio.current || audioPlaybackQueue.current.length === 0) {
            return;
        }
        isPlayingAudio.current = true;
        const playAudio = audioPlaybackQueue.current.shift();
        if (playAudio) {
            await playAudio();
        }
        isPlayingAudio.current = false;
        playNextAudio();
    }, []);

    const processFullTranscription = useCallback(async () => {
        setStatusMessage('Analisando transcrição...');
        const transcriptionText = transcription.map(turn => `${turn.speaker}: ${turn.text}`).join('\n');
        
        const extractedAnamnesis = await extractAnamnesisFromText(transcriptionText);
        
        setAnamnesis(prev => ({
            ...extractedAnamnesis,
            identificacao: prev.identificacao.length > 0 && prev.identificacao.join('').trim() !== '' 
                ? prev.identificacao 
                : extractedAnamnesis.identificacao,
        }));
        
        setStatusMessage('Gerando análises clínicas...');
        const anamnesisJson = JSON.stringify(extractedAnamnesis);

        const [qTree, hypotheses, alerts] = await Promise.all([
            generateQuestionTree(anamnesisJson),
            generateDiagnosticHypotheses(anamnesisJson),
            generateClinicalAlerts(anamnesisJson),
        ]);
        
        setQuestionTree(qTree);
        setDiagnosticHypotheses(hypotheses);
        setClinicalAlerts(alerts);
        
        setStatusMessage('Análise completa.');
    }, [transcription]);

    // FIX: Moved stopListening before startListening to resolve the "used before declaration" error.
    // startListening depends on stopListening, so it must be declared first.
    const stopListening = useCallback(async () => {
        if (!isListening) return;
        
        setIsListening(false);
        setStatusMessage('Finalizando sessão...');
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

        mediaStreamRef.current?.getTracks().forEach(track => track.stop());
        scriptProcessorRef.current?.disconnect();
        mediaStreamSourceRef.current?.disconnect();
        inputAudioContextRef.current?.close();

        if (sessionPromiseRef.current) {
            try {
                const session = await sessionPromiseRef.current;
                session.close();
            } catch (e) {
                console.error("Error closing session", e);
            }
        }
        
        sessionPromiseRef.current = null;
        
        setIsProcessing(true);
        // Defer processing to allow state updates to settle
        setTimeout(() => {
            processFullTranscription();
            setIsProcessing(false);
        }, 100);

    }, [isListening, processFullTranscription]);


    const startListening = useCallback(async () => {
        if (isListening || isRecordingNote) return;
        
        resetState();
        setStatusMessage('Iniciando sessão...');

        try {
            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: async () => {
                        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                        mediaStreamRef.current = stream;
                        mediaStreamSourceRef.current = inputAudioContextRef.current!.createMediaStreamSource(stream);
                        scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createPcmBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };

                        mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (base64Audio) {
                             audioPlaybackQueue.current.push(async () => {
                                const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current!, 24000, 1);
                                const source = outputAudioContextRef.current!.createBufferSource();
                                source.buffer = audioBuffer;
                                source.connect(outputAudioContextRef.current!.destination);
                                source.start();
                                await new Promise(resolve => source.onended = resolve);
                            });
                            playNextAudio();
                        }
                        
                        if (message.serverContent?.inputTranscription) {
                            currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                            setLiveTurn({ speaker: 'Paciente', text: currentInputTranscriptionRef.current });
                        } else if (message.serverContent?.outputTranscription) {
                            currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                            setLiveTurn({ speaker: 'Assistente', text: currentOutputTranscriptionRef.current });
                        }
      
                        if (message.serverContent?.turnComplete) {
                            const fullInput = currentInputTranscriptionRef.current.trim();
                            const fullOutput = currentOutputTranscriptionRef.current.trim();
                            
                            setTranscription(prev => {
                                const newTurns = [...prev];
                                if (fullInput) newTurns.push({ speaker: 'Paciente', text: fullInput });
                                if (fullOutput) newTurns.push({ speaker: 'Assistente', text: fullOutput });
                                return newTurns;
                            });

                            currentInputTranscriptionRef.current = '';
                            currentOutputTranscriptionRef.current = '';
                            setLiveTurn({ speaker: null, text: '' });
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        setStatusMessage('Erro na conexão. Tente novamente.');
                        stopListening();
                    },
                    onclose: (e: CloseEvent) => {
                        console.log('Session closed.');
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    systemInstruction: 'Você é um assistente médico amigável e prestativo, conduzindo uma anamnese ginecológica. Fale de forma clara e profissional. Faça perguntas para coletar as informações necessárias.',
                },
            });

            setIsListening(true);
            setStatusMessage('Escutando a consulta...');
            timerIntervalRef.current = window.setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);

        } catch (error) {
            console.error("Failed to start listening:", error);
            setStatusMessage("Erro ao iniciar. Verifique as permissões do microfone.");
        }
    }, [isListening, isRecordingNote, playNextAudio, stopListening]);

    const updateAnamnesisSection = useCallback((section: AnamnesisSectionKey, data: string[]) => {
        setAnamnesis(prev => ({ ...prev, [section]: data, }));
    }, []);

    const updateAnamnesisItem = useCallback((section: AnamnesisSectionKey, index: number, newText: string) => {
        setAnamnesis(prev => {
            const newSectionItems = [...prev[section]];
            if (newText.trim() === '') newSectionItems.splice(index, 1);
            else newSectionItems[index] = newText;
            return { ...prev, [section]: newSectionItems, };
        });
    }, []);

    const addAnamnesisItem = useCallback((section: AnamnesisSectionKey) => {
        setAnamnesis(prev => ({ ...prev, [section]: [...prev[section], ''], }));
    }, []);

    // --- VOICE NOTE FUNCTIONS ---
    const startRecordingNote = useCallback(async (section: AnamnesisSectionKey) => {
        if (isListening || isRecordingNote) return;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            noteAudioChunksRef.current = [];
            noteMediaRecorderRef.current = new MediaRecorder(stream);
            noteMediaRecorderRef.current.ondataavailable = event => noteAudioChunksRef.current.push(event.data);
            noteMediaRecorderRef.current.onstop = () => {
                stream.getTracks().forEach(track => track.stop());
                const audioBlob = new Blob(noteAudioChunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(audioBlob);
                if (voiceNotes[section]) URL.revokeObjectURL(voiceNotes[section]);
                setVoiceNotes(prev => ({...prev, [section]: url}));
                noteAudioChunksRef.current = [];
            };
            noteMediaRecorderRef.current.start();
            setIsRecordingNote(true);
            setRecordingNoteSection(section);
            setStatusMessage(`Gravando nota...`);
        } catch (error) {
            console.error("Failed to start note recording:", error);
            setStatusMessage("Erro ao gravar nota. Verifique permissões.");
        }
    }, [isListening, isRecordingNote, voiceNotes]);

    const stopRecordingNote = useCallback(() => {
        if (!isRecordingNote || !noteMediaRecorderRef.current) return;
        noteMediaRecorderRef.current.stop();
        setIsRecordingNote(false);
        setRecordingNoteSection(null);
        setStatusMessage('Nota gravada com sucesso.');
        setTimeout(() => setStatusMessage(isListening ? 'Escutando a consulta...' : 'Pronto para iniciar a consulta.'), 2000);
    }, [isRecordingNote, isListening]);

    const deleteVoiceNote = useCallback((section: AnamnesisSectionKey) => {
        if (voiceNotes[section]) {
            URL.revokeObjectURL(voiceNotes[section]);
            setVoiceNotes(prev => {
                const newState = {...prev};
                delete newState[section];
                return newState;
            });
            if(playingNoteKey === section) {
                noteAudioPlayerRef.current?.pause();
                setPlayingNoteKey(null);
            }
        }
    }, [voiceNotes, playingNoteKey]);

    const playVoiceNote = useCallback((key: AnamnesisSectionKey, url: string) => {
        if (!noteAudioPlayerRef.current) {
            noteAudioPlayerRef.current = new Audio();
            noteAudioPlayerRef.current.onended = () => setPlayingNoteKey(null);
            noteAudioPlayerRef.current.onpause = () => setPlayingNoteKey(null);
        }
        if (playingNoteKey === key) {
            noteAudioPlayerRef.current.pause();
        } else {
            if (playingNoteKey) noteAudioPlayerRef.current.pause();
            noteAudioPlayerRef.current.src = url;
            noteAudioPlayerRef.current.play();
            setPlayingNoteKey(key);
        }
    }, [playingNoteKey]);


    useEffect(() => {
        return () => {
            if (noteAudioPlayerRef.current) {
                noteAudioPlayerRef.current.pause();
                noteAudioPlayerRef.current = null;
            }
            Object.values(voiceNotes).forEach(URL.revokeObjectURL);
        };
    }, [voiceNotes]);


    return {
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
        voiceNotes,
        isRecordingNote,
        recordingNoteSection,
        playingNoteKey,
        startRecordingNote,
        stopRecordingNote,
        deleteVoiceNote,
        playVoiceNote,
    };
};

export default useAnamnesisAssistant;