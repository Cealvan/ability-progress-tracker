import React from 'react';

export const AbilityInnovationsLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 95 30" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g fontFamily="Arial, Helvetica, sans-serif" fontSize="12" fontWeight="bold">
        <text x="0" y="16" fill="#0369A1">ability</text>
        <circle cx="1.5" cy="23.5" r="1.8" fill="#0369A1" />
        <text x="7" y="26" fill="#14B8A6">innovations</text>
        <text style={{whiteSpace: 'pre'}} fontFamily="Arial" fontSize="6" fontWeight="normal">
            <tspan x="86" y="26" fill="#14B8A6">®</tspan>
        </text>
    </g>
  </svg>
);
