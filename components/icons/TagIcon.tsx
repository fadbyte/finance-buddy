import React from 'react';

export const TagIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 20 20" 
        fill="currentColor" 
        {...props}
    >
        <path d="M3 3a1 1 0 00-1 1v1.586a1 1 0 00.293.707l6 6a1 1 0 001.414 0l4.586-4.586a1 1 0 000-1.414l-6-6A1 1 0 008.586 3H4a1 1 0 00-1 1zM5 5a1 1 0 100 2 1 1 0 000-2z" />
    </svg>
);