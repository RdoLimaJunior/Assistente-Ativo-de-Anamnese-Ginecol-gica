import React, { useState } from 'react';
import { ClinicalAlert } from '../types';
import FireIcon from './icons/FireIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import InformationCircleIcon from './icons/InformationCircleIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';

interface ClinicalAlertsBarProps {
  alerts: ClinicalAlert[];
  isProcessing: boolean;
}

const getAlertStyles = (severity: 'Alta' | 'Média' | 'Baixa') => {
  switch (severity) {
    case 'Alta':
      return {
        icon: <FireIcon className="w-5 h-5 text-danger" />,
        bgColor: 'bg-red-50',
        borderColor: 'border-danger',
        textColor: 'text-red-800',
        summaryColor: 'text-danger',
      };
    case 'Média':
      return {
        icon: <ExclamationTriangleIcon className="w-5 h-5 text-warning" />,
        bgColor: 'bg-yellow-50',
        borderColor: 'border-warning',
        textColor: 'text-yellow-800',
        summaryColor: 'text-warning',
      };
    case 'Baixa':
      return {
        icon: <InformationCircleIcon className="w-5 h-5 text-info" />,
        bgColor: 'bg-blue-50',
        borderColor: 'border-info',
        textColor: 'text-blue-800',
        summaryColor: 'text-info',
      };
  }
};

const ClinicalAlertsBar: React.FC<ClinicalAlertsBarProps> = ({ alerts, isProcessing }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isProcessing && alerts.length === 0) {
    return (
        <div className="bg-slate-100 border border-border rounded-lg p-3 text-sm text-text-secondary text-center">
            Nenhum alerta clínico detectado.
        </div>
    );
  }

  const highSeverityCount = alerts.filter(a => a.severidade === 'Alta').length;
  const mediumSeverityCount = alerts.filter(a => a.severidade === 'Média').length;

  const summaryText = () => {
    const parts = [];
    if (highSeverityCount > 0) parts.push(<span key="high" className="font-bold text-danger">{`${highSeverityCount} de Alta Severidade`}</span>);
    if (mediumSeverityCount > 0) parts.push(<span key="medium" className="font-semibold text-warning">{`${mediumSeverityCount} de Média Severidade`}</span>);
    
    if (parts.length === 0) return `Nenhum alerta de alta ou média severidade.`;
    
    return (<>{parts.reduce((prev, curr) => [prev, ', ', curr] as any)}</>);
  };


  return (
    <div className={`border rounded-xl transition-all duration-300 ${isOpen ? 'shadow-md' : 'shadow-sm'}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 flex justify-between items-center bg-surface rounded-t-xl"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
            <span className="font-semibold text-text-primary">Alertas Clínicos:</span>
            <span className="text-sm text-text-secondary">{summaryText()}</span>
        </div>
        <ChevronDownIcon className={`w-5 h-5 text-text-secondary transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <div className={`overflow-hidden transition-max-height duration-500 ease-in-out ${isOpen ? 'max-h-96' : 'max-h-0'}`}>
        <div className="p-4 border-t border-border bg-slate-50 space-y-2">
            {alerts.length > 0 ? (
                alerts.map((alert, index) => {
                    const styles = getAlertStyles(alert.severidade);
                    return (
                        <div key={index} className={`p-3 rounded-md flex items-start gap-3 border-l-4 ${styles.bgColor} ${styles.borderColor}`}>
                            <div className="flex-shrink-0 mt-0.5">{styles.icon}</div>
                            <div>
                                <p className={`font-semibold text-sm ${styles.textColor}`}>{alert.tipo}</p>
                                <p className={`text-sm ${styles.textColor}`}>{alert.descricao}</p>
                            </div>
                        </div>
                    );
                })
            ) : (
                <p className="text-sm text-center text-text-secondary italic p-2">
                    {isProcessing ? 'Analisando em busca de alertas...' : 'Nenhum alerta detectado.'}
                </p>
            )}
        </div>
      </div>
    </div>
  );
};

export default ClinicalAlertsBar;