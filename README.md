📘 README.md — Assistente de Anamnese Ginecológica com Escuta Ativa (IA Studio)
🩺 Visão Geral

Este projeto implementa um assistente inteligente de anamnese ginecológica capaz de:

escutar e transcrever o áudio em tempo real

separar automaticamente as falas do médico e da paciente

organizar a anamnese segundo protocolos nacionais

sugerir perguntas adicionais durante a consulta

construir uma árvore dinâmica de anamnese conforme a conversa evolui

calcular probabilidades clínicas (%) baseadas em dados epidemiológicos

priorizar o uso de dados oficiais brasileiros (DATASUS)

nunca inventar, adulterar ou gerar informações sem referências confiáveis

Trata-se de uma ferramenta de apoio clínico, não um substituto para o profissional de saúde.

🎯 Objetivo do Projeto

Apoiar médicos ginecologistas na condução de anamneses completas, precisas e bem documentadas, mantendo o foco no paciente e aumentando a qualidade das decisões clínicas.

🧠 Características Principais
🎧 1. Escuta Ativa

Transcrição automática em tempo real.

Identificação de falantes (médico/paciente).

Organização clara:

[Médico]: ...
[Paciente]: ...

🌳 2. Árvore Dinâmica de Anamnese

O assistente gera e expande automaticamente uma árvore lógica de perguntas, baseada nos tópicos:

Motivo da consulta

HMA

Histórico menstrual

Vida sexual

Obstetrícia

Dor pélvica

Corrimentos

Sangramentos anormais

Comorbidades

Fatores de risco

Hábitos de vida

A árvore é atualizada ao vivo conforme a paciente responde.

🧩 3. Sugeridor Inteligente de Perguntas

O assistente detecta lacunas na anamnese e sugere perguntas adicionais, por exemplo:

Sintoma sem localização

Dor sem duração

Sangramento sem período do ciclo

Histórico sexual incompleto

Riscos para IST não investigados

📊 4. Probabilidade Clínica (%)

Com base em:

sintomas relatados

prevalência epidemiológica brasileira

protocolos do Ministério da Saúde

dados do DATASUS (fonte primária)

O sistema retorna probabilidades estimadas, por exemplo:

Probabilidade atual de Doença Inflamatória Pélvica: 67% (baseada em sintomas, fatores de risco e dados epidemiológicos brasileiros).

Sempre indicando incerteza quando aplicável.

📚 5. Fontes de Dados

Fonte principal (obrigatória):

DATASUS — Departamento de Informática do SUS

Fontes secundárias:

Protocolos Clínicos e Diretrizes Terapêuticas (PCDT/MS)

FEBRASGO

Epidemiologia brasileira de saúde pública

Jamais utiliza fontes não confiáveis ou desconhecidas.

🛡️ 6. Política de Segurança

O assistente:

nunca inventa dados

nunca gera diagnósticos definitivos

nunca fornece medicamentos ou condutas clínicas sem referência

sempre declara limitações

apenas apoia o médico — não substitui decisões clínicas

🗂️ Estrutura do Projeto
/
├── README.md
├── prompt.json
├── /docs
│   └── fluxograma-anamnese.png
├── /samples
│   └── exemplo-transcricao.md
└── /outputs
    └── relatorio-anamnese-modelo.md

🚀 Como Usar no IA Studio

Abra o IA Studio.

Crie um novo projeto.

Vá em Instructions → Write your own.

Cole o conteúdo completo do arquivo prompt.json gerado anteriormente.

Configure o modelo de áudio/voz para escuta contínua.

Teste com gravações reais ou simulações de diálogo.

📄 Exemplo de Saída Estruturada
[Médico]: Quando começou sua dor?
[Paciente]: Há dois dias.

## Resumo da Anamnese
- Dor pélvica há 48h
- Intensidade moderada
- Relacionada ao ciclo: não
- Corrimento presente

## Hipóteses Diagnósticas (estimativa)
- DIP: 67%
- Cisto ovariano hemorrágico: 42%
- Endometriose: 21%

Fonte: DATASUS + diretrizes MS

🧪 Testes Recomendados

Pacientes fictícias de diferentes idades (16 a 90).

Sintomas comuns: dor pélvica, corrimento, irregularidade menstrual.

Casos de alta complexidade: SOP, endometriose, DIP, miomas.

👨‍⚕️ Limitações Importantes

Não substitui exame físico.

Não substitui exames de imagem ou laboratoriais.

Probabilidades são estimativas, não diagnósticos.

🤝 Contribuição

Sinta-se livre para:

abrir issues

sugerir melhorias

adicionar novos módulos

ampliar o escopo para obstetrícia ou outras especialidades

📜 Licença

Uso restrito para fins clínicos, acadêmicos e de pesquisa.
Consultas reais devem sempre estar acompanhadas por profissional habilitado.