import React from 'react';

export const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <marker id="arrowhead" markerWidth="5" markerHeight="3.5" refX="4.5" refY="1.75" orient="auto">
                <polygon points="0 0, 5 1.75, 0 3.5" fill="currentColor" />
            </marker>
        </defs>
        
        {/* Bars with pleasant colors */}
        <rect x="2" y="15" width="5" height="6" rx="1.5" fill="#fecdd3" /> {/* rose-200 */}
        <rect x="9.5" y="10" width="5" height="11" rx="1.5" fill="#fde68a" /> {/* amber-200 */}
        <rect x="17" y="5" width="5" height="16" rx="1.5" fill="#bae6fd" /> {/* sky-200 */}

        {/* Figures (simplified silhouettes) using currentColor to match the line */}
        <g fill="currentColor" opacity="0.7">
            {/* Figure 1 */}
            <circle cx="4.5" cy="13.2" r="1.2" />
            <rect x="3.2" y="14.5" width="2.6" height="0.5" rx="0.25" />
            
            {/* Figure 2 */}
            <circle cx="12" cy="8.2" r="1.5" />
            <rect x="10.5" y="9.8" width="3" height="0.5" rx="0.25" />
            
            {/* Figure 3 */}
            <circle cx="19.5" cy="3.2" r="1.8" />
            <rect x="17.5" y="5.1" width="4" height="0.5" rx="0.25" />
        </g>
        
        {/* Progress Line */}
        <path 
            d="M 1 20.5 C 5 16, 8 13.5, 12 12.5 C 16 11.5, 18 7, 21 4" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            fill="none" 
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
        />
    </svg>
);
