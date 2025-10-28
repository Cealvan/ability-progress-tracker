import React from 'react';
import { Child, ParentStatus } from '../types';
import { TherapyTypeIcon } from './TherapyTypeIcon';
import { calculateAge } from '../utils/ageCalculator';

interface ChildCardProps {
  child: Child;
  onSelect: () => void;
  onInvite: () => void;
}

export const ChildCard: React.FC<ChildCardProps> = ({ child, onSelect, onInvite }) => {
  const goalsInProgress = child.goals.filter(g => g.status === 'In Progress').length;

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  const handleInviteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onInvite();
  }
  
  const { years: ageYears, months: ageMonths } = calculateAge(child.dob);

  const formatAgeCompact = (years: number, months: number): string => {
    const parts = [];
    if (years > 0) parts.push(`${years}y`);
    if (months > 0) parts.push(`${months}m`);
    if (parts.length === 0) return '0m';
    return parts.join(' ');
  };

  const renderParentStatus = () => {
    switch(child.parentStatus) {
      case ParentStatus.Active:
        return <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full">Parent Active</span>;
      case ParentStatus.Invited:
        return <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded-full">Invitation Sent</span>;
      case ParentStatus.NotInvited:
        return <button onClick={handleInviteClick} className="text-xs font-bold text-white bg-rose-500 px-3 py-1.5 rounded-full hover:bg-rose-600 transition-all shadow-sm hover:shadow-md">Invite Parent</button>;
      default:
        return null;
    }
  }

  return (
    <div 
      className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-slate-200/80 hover:shadow-xl hover:border-rose-300/80 transition-all flex flex-col justify-between hover:-translate-y-1"
    >
      <div 
        className="cursor-pointer"
        onClick={onSelect}
      >
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-bold text-2xl shadow-inner">
              {getInitials(child.name)}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">{child.name}</h3>
            <p className="text-sm text-slate-500">Age: {formatAgeCompact(ageYears, ageMonths)}</p>
          </div>
        </div>
        <div className="mt-5 pt-5 border-t border-slate-100">
          <div className="flex justify-between items-center text-sm">
            <span className="font-semibold text-slate-600">Active Goals:</span>
            <span className="font-bold text-sky-600 bg-sky-100 px-2.5 py-1 rounded-full">{goalsInProgress}</span>
          </div>
          <div className="flex items-center flex-wrap gap-2 mt-4">
            {child.therapies.map(therapy => (
              <div key={therapy} className="flex items-center bg-slate-100/80 text-slate-700 text-xs font-medium px-2 py-1 rounded-full">
                <TherapyTypeIcon therapyType={therapy} className="w-3.5 h-3.5 mr-1.5" />
                {therapy}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 pt-5 border-t border-slate-100 text-center">
        {renderParentStatus()}
      </div>
    </div>
  );
};