import React from 'react';

const MicIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a.75.75 0 0 0 .75-.75V5.25a3.75 3.75 0 0 0-7.5 0v12.75c0 .414.336.75.75.75h4.5Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 12h7.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a.75.75 0 0 0 .75-.75V5.25a3.75 3.75 0 0 1 7.5 0v12.75c0 .414-.336.75-.75.75h-4.5Z" />
  </svg>
);

export default MicIcon;
