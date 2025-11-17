
export interface TranscriptionTurn {
  speaker: 'Médico' | 'Paciente' | 'Sistema' | 'Assistente';
  text: string;
}

export interface Anamnesis {
  identificacao: string[];
  queixaPrincipal: string[];
  historiaDoencaAtual: string[];
  antecedentesGinecologicos: string[];
  antecedentesObstetricos: string[];
  historiaSexualReprodutiva: string[];
  historicoISTs: string[];
  habitosDeVida: string[];
  medicacoesAlergias: string[];
  antecedentesPessoaisFamiliares: string[];
  examesMencionados: string[];
  observacoesClinicas: string[];
}

export type AnamnesisSectionKey = keyof Anamnesis;

export enum QuestionStatus {
  RESPONDIDO = 'respondido',
  MENCIONADO = 'mencionado',
  NAO_MENCIONADO = 'não mencionado',
}

export interface QuestionNode {
  topic: string;
  status: QuestionStatus;
  children?: QuestionNode[];
}

export interface QuestionTree {
  tree: QuestionNode[];
  suggestions: string[];
}

export interface DiagnosticHypothesis {
    hipotese: string;
    probabilidade: number; // 0 to 100
    justificativa: string;
    nivelConfianca: 'Alto' | 'Médio' | 'Baixo';
    fonteDados: string;
}

export interface PcmBlob {
  data: string;
  mimeType: string;
}

export type AlertSeverity = 'Alta' | 'Média' | 'Baixa';

export interface ClinicalAlert {
  severidade: AlertSeverity;
  tipo: 'Sinal de Alerta' | 'Inconsistência Clínica' | 'Lacuna de Informação';
  descricao: string;
}