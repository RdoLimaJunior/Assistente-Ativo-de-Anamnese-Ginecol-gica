

import { GoogleGenAI, Type } from '@google/genai';
import { Anamnesis, QuestionTree, TranscriptionTurn, DiagnosticHypothesis, ClinicalAlert } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const anamnesisSchema = {
    type: Type.OBJECT,
    properties: {
        identificacao: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Nome, idade, profissão da paciente." },
        queixaPrincipal: { type: Type.ARRAY, items: { type: Type.STRING }, description: "O motivo principal da consulta, com as palavras da paciente." },
        historiaDoencaAtual: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Detalhes sobre a queixa principal: início, duração, características." },
        antecedentesGinecologicos: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Menarca, ciclo menstrual, DUM, contracepção, gestações, partos, abortos." },
        antecedentesObstetricos: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Detalhes sobre gestações anteriores (Gesta, Para, Abortos)." },
        historiaSexualReprodutiva: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Início da atividade sexual, número de parceiros, libido, satisfação." },
        historicoISTs: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Infecções Sexualmente Transmissíveis prévias e tratamentos." },
        habitosDeVida: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Alimentação, atividade física, tabagismo, etilismo, uso de drogas." },
        medicacoesAlergias: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Medicamentos em uso contínuo e histórico de alergias." },
        antecedentesPessoaisFamiliares: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Doenças prévias, cirurgias, histórico familiar de doenças (câncer, diabetes)." },
        examesMencionados: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Resultados de exames anteriores mencionados na consulta." },
        observacoesClinicas: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Observações do médico durante a conversa não classificáveis acima." },
    },
    required: ["identificacao", "queixaPrincipal", "historiaDoencaAtual", "antecedentesGinecologicos", "antecedentesObstetricos", "historiaSexualReprodutiva", "historicoISTs", "habitosDeVida", "medicacoesAlergias", "antecedentesPessoaisFamiliares", "examesMencionados", "observacoesClinicas"],
};

const questionTreeSchema = {
    type: Type.OBJECT,
    properties: {
        suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "3 a 5 perguntas curtas e diretas que o médico pode fazer para preencher lacunas na anamnese."
        },
        tree: {
            type: Type.ARRAY,
            description: "Estrutura em árvore dos tópicos da anamnese.",
            items: {
                type: Type.OBJECT,
                properties: {
                    topic: { type: Type.STRING },
                    status: { type: Type.STRING, enum: ['respondido', 'mencionado', 'não mencionado'] },
                    children: {
                        type: Type.ARRAY,
                        items: {
                           type: Type.OBJECT,
                           properties: {
                                topic: { type: Type.STRING },
                                status: { type: Type.STRING, enum: ['respondido', 'mencionado', 'não mencionado'] },
                           },
                           required: ["topic", "status"],
                        }
                    }
                },
                required: ["topic", "status"]
            }
        }
    },
    required: ["suggestions", "tree"]
};

const diagnosticHypothesesSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            hipotese: { type: Type.STRING, description: "O nome da hipótese diagnóstica (ex: 'Doença Inflamatória Pélvica')." },
            probabilidade: { type: Type.NUMBER, description: "A probabilidade estimada em porcentagem (0-100)." },
            justificativa: { type: Type.STRING, description: "Breve explicação do porquê desta hipótese, com base nos sintomas e dados." },
            nivelConfianca: { type: Type.STRING, enum: ['Alto', 'Médio', 'Baixo'], description: "O nível de confiança nesta estimativa." },
            fonteDados: { type: Type.STRING, description: "A principal fonte de dados usada para a estimativa (ex: 'DATASUS', 'Protocolo MS')." },
        },
        required: ["hipotese", "probabilidade", "justificativa", "nivelConfianca", "fonteDados"],
    }
};

const clinicalAlertsSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            severidade: { type: Type.STRING, enum: ['Alta', 'Média', 'Baixa'] },
            tipo: { type: Type.STRING, enum: ['Sinal de Alerta', 'Inconsistência Clínica', 'Lacuna de Informação'] },
            descricao: { type: Type.STRING, description: "Descrição clara e concisa do alerta para o médico." }
        },
        required: ["severidade", "tipo", "descricao"]
    }
};

export const extractAnamnesisFromText = async (transcriptionText: string): Promise<Anamnesis> => {
     try {
        const prompt = `
            Você é um assistente de IA especializado em analisar transcrições de consultas ginecológicas.
            Com base na transcrição completa fornecida abaixo, extraia TODAS as informações clínicas relevantes.
            Organize os dados extraídos na estrutura de anamnese, seguindo o schema JSON fornecido.
            
            REGRAS:
            - A resposta DEVE ser um JSON válido.
            - Não invente informações. Se um campo da anamnese não foi mencionado, retorne um array vazio.
            - Seja conciso e extraia apenas os pontos-chave.

            TRANSCRIÇÃO DA CONSULTA:
            ---
            ${transcriptionText}
            ---
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: anamnesisSchema
            }
        });

        return JSON.parse(response.text) as Anamnesis;

    } catch (error) {
        console.error("Error extracting anamnesis with Gemini:", error);
        throw new Error("Falha ao extrair a anamnese da transcrição.");
    }
}


export const generateQuestionTree = async (currentAnamnesisJson: string): Promise<QuestionTree> => {
    try {
        const prompt = `
            Você é um assistente clínico de IA. Baseado na anamnese ginecológica parcialmente preenchida abaixo, sua tarefa é:
            1. Identificar lacunas de informação importantes.
            2. Gerar uma lista de 3 a 5 perguntas curtas e diretas que o médico pode fazer para obter as informações faltantes.
            3. Criar uma árvore de status para os principais tópicos da anamnese, classificando cada um como 'respondido', 'mencionado' (parcialmente respondido) ou 'não mencionado'.

            Anamnese atual:
            ---
            ${currentAnamnesisJson}
            ---

            Forneça a resposta no formato JSON especificado.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: questionTreeSchema
            }
        });

        return JSON.parse(response.text) as QuestionTree;
    } catch (error) {
        console.error("Error generating question tree with Gemini:", error);
        throw new Error("Falha ao gerar a árvore de perguntas.");
    }
};

export const generateDiagnosticHypotheses = async (currentAnamnesisJson: string): Promise<DiagnosticHypothesis[]> => {
    try {
        const prompt = `
            Você é um assistente de IA para suporte à decisão clínica em ginecologia, com foco em dados brasileiros (DATASUS, Protocolos MS).
            Baseado na anamnese ginecológica fornecida, gere uma lista de 2 a 4 hipóteses diagnósticas mais prováveis.
            
            REGRAS OBRIGATÓRIAS:
            1. Para cada hipótese, forneça a probabilidade estimada (%) baseada na correlação entre os sintomas apresentados e dados epidemiológicos do Brasil.
            2. Justifique CADA hipótese com base nos achados da anamnese.
            3. Atribua um nível de confiança ('Alto', 'Médio', 'Baixo') para cada estimativa.
            4. Indique a fonte principal da informação (ex: 'DATASUS', 'Protocolo MS', 'FEBRASGO').
            5. NÃO forneça diagnósticos definitivos. A saída é para apoio clínico.

            Anamnese atual:
            ---
            ${currentAnamnesisJson}
            ---

            Retorne a resposta ESTRITAMENTE no formato JSON especificado.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: diagnosticHypothesesSchema,
                temperature: 0.5,
            }
        });

        return JSON.parse(response.text) as DiagnosticHypothesis[];
    } catch (error) {
        console.error("Error generating diagnostic hypotheses with Gemini:", error);
        throw new Error("Falha ao gerar as hipóteses diagnósticas.");
    }
};

export const generateClinicalAlerts = async (currentAnamnesisJson: string): Promise<ClinicalAlert[]> => {
    try {
        const prompt = `
            Você é um assistente de IA para auditoria clínica em tempo real. Sua função é identificar pontos críticos em uma anamnese ginecológica.
            Analise a anamnese fornecida e identifique:
            1.  **Sinais de Alerta (Severidade: Alta):** Combinações de sintomas que sugerem condições graves (ex: febre + dor pélvica intensa).
            2.  **Inconsistências Clínicas (Severidade: Média):** Informações contraditórias (ex: paciente relata menopausa mas também sangramento recente).
            3.  **Lacunas de Informação (Severidade: Baixa):** Tópicos importantes que não foram abordados ou detalhados o suficiente (ex: sangramento anormal sem detalhes de volume/frequência).

            Anamnese atual:
            ---
            ${currentAnamnesisJson}
            ---

            Retorne um array JSON contendo todos os alertas encontrados. Se nenhum alerta for encontrado, retorne um array vazio.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: clinicalAlertsSchema
            }
        });

        return JSON.parse(response.text) as ClinicalAlert[];
    } catch (error) {
        console.error("Error generating clinical alerts with Gemini:", error);
        // Retorna um array vazio em caso de erro para não quebrar a UI
        return [];
    }
};