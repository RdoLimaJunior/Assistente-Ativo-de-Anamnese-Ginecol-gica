
import React from 'react';
import { QuestionTree, QuestionNode, QuestionStatus } from '../types';
import LoadingOverlay from './LoadingOverlay';

interface QuestionTreePanelProps {
  tree: QuestionTree;
  isProcessing: boolean;
}

const getStatusStyles = (status: QuestionStatus) => {
  switch (status) {
    case QuestionStatus.RESPONDIDO:
      return { icon: '✓', color: 'text-success' };
    case QuestionStatus.MENCIONADO:
      return { icon: '!', color: 'text-warning' };
    case QuestionStatus.NAO_MENCIONADO:
      return { icon: '?', color: 'text-danger' };
    default:
      return { icon: '•', color: 'text-slate-400' };
  }
};

const Node: React.FC<{ node: QuestionNode; level: number }> = ({ node, level }) => {
  const { icon, color } = getStatusStyles(node.status);
  return (
    <div>
      <div className="flex items-center">
        <span className={`w-6 text-center font-bold ${color}`}>{icon}</span>
        <span className="flex-1 text-text-primary">{node.topic}</span>
        <span className="text-xs text-text-secondary capitalize">{node.status}</span>
      </div>
      {node.children && (
        <div style={{ paddingLeft: `${(level + 1) * 16}px` }} className="border-l border-border ml-3 mt-1">
          {node.children.map((child, index) => (
            <Node key={index} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

const QuestionTreePanel: React.FC<QuestionTreePanelProps> = ({ tree, isProcessing }) => {
  return (
    <div className="bg-surface rounded-xl shadow-md flex flex-col h-full max-h-[40vh] lg:max-h-none relative border border-border">
      {isProcessing && <LoadingOverlay message="Gerando sugestões..." />}
      <h2 className="text-xl font-semibold p-4 border-b border-border text-text-primary">
        Árvore Dinâmica de Perguntas
      </h2>
      <div className="flex-grow p-4 overflow-y-auto">
        <div className="mb-6">
          <h3 className="font-semibold text-secondary mb-3">Sugestões de Acompanhamento</h3>
          {tree.suggestions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tree.suggestions.map((suggestion, index) => (
                <span key={index} className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1.5 rounded-full cursor-default">
                  {suggestion}
                </span>
              ))}
            </div>
          ) : (
             <p className="text-xs text-slate-500 italic">Nenhuma sugestão no momento.</p>
          )}
        </div>
        <div>
          <h3 className="font-semibold text-secondary mb-3">Tópicos da Anamnese</h3>
          <div className="space-y-2 text-sm">
            {tree.tree.length > 0 ? tree.tree.map((node, index) => (
              <Node key={index} node={node} level={0} />
            )) : (
               <p className="text-xs text-slate-500 italic">Aguardando início da consulta.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionTreePanel;