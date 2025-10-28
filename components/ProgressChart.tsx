import React from 'react';
import { ProgressNote } from '../types';

interface ProgressChartProps {
  notes: ProgressNote[];
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ notes }) => {
  if (notes.length < 2) return null;

  const sortedNotes = [...notes].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const dates = sortedNotes.map(n => new Date(n.date));

  const width = 300;
  const height = 150;
  const padding = 30;

  const minX = dates[0].getTime();
  const maxX = dates[dates.length - 1].getTime();
  
  const minY = 0;
  const maxY = 100;

  const getX = (date: Date) => {
    if (maxX === minX) return padding;
    return ((date.getTime() - minX) / (maxX - minX)) * (width - padding * 2) + padding;
  };

  const getY = (rating: number) => {
    return height - (((rating - minY) / (maxY - minY)) * (height - padding * 2) + padding);
  };

  const linePath = sortedNotes
    .map((note, i) => {
      const x = getX(new Date(note.date));
      const y = getY(note.progressRating);
      return `${i === 0 ? 'M' : 'L'} ${x},${y}`;
    })
    .join(' ');
    
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  }

  return (
    <div className="bg-white/50 p-2 rounded-lg border border-slate-200/80 w-full max-w-sm">
      <svg viewBox={`0 0 ${width} ${height}`} aria-labelledby="chart-title" role="img">
        <title id="chart-title">Goal Progress Over Time</title>
        {/* Y-axis labels */}
        {[0, 25, 50, 75, 100].map(rating => (
            <g key={`y-axis-${rating}`}>
                <text x={padding - 8} y={getY(rating) + 3} textAnchor="end" fontSize="9" fill="#94a3b8">
                    {rating}%
                </text>
                 <line x1={padding} x2={width - padding} y1={getY(rating)} y2={getY(rating)} stroke="#e2e8f0" strokeWidth="0.5" />
            </g>
        ))}
        {/* X-axis labels */}
        <text x={padding} y={height - padding + 15} textAnchor="start" fontSize="9" fill="#94a3b8">
            {formatDate(dates[0])}
        </text>
        <text x={width - padding} y={height - padding + 15} textAnchor="end" fontSize="9" fill="#94a3b8">
            {formatDate(dates[dates.length - 1])}
        </text>
        
        {/* Line */}
        <path d={linePath} fill="none" stroke="#f43f5e" strokeWidth="2" />
        
        {/* Points */}
        {sortedNotes.map((note, i) => (
          <circle
            key={i}
            cx={getX(new Date(note.date))}
            cy={getY(note.progressRating)}
            r="3"
            fill="#f43f5e"
            stroke="#fff"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
};