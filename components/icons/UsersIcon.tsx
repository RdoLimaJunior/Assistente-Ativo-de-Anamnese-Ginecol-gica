import React from 'react';

const UsersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.75-5.418c-1.5-4.042-5.024-7.304-9.25-7.304S3.75 9.258 2.25 13.302A9.094 9.094 0 0 0 6 18.72m12 0a9.048 9.048 0 0 1-12 0m12 0a9.048 9.048 0 0 0-12 0m12 0v.012A9.07 9.07 0 0 1 12 21a9.07 9.07 0 0 1-6-.268v-.012m12 0a9.048 9.048 0 0 0-12 0" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Z" />
    </svg>
);

export default UsersIcon;
