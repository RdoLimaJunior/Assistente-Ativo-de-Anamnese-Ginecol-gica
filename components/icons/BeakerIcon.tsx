import React from 'react';

const BeakerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .587-.213 1.158-.595 1.591l-2.105 2.105M14.25 3.104c.251.023.501.05.75.082M19 14.5h-4.5m0 0l-2.105-2.105M14.5 14.5v5.25c0 .621-.504 1.125-1.125 1.125h-2.5c-.621 0-1.125-.504-1.125-1.125v-5.25M4.875 14.5h4.5" />
    </svg>
);

export default BeakerIcon;
