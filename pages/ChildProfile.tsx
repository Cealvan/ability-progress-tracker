import React, { useState } from 'react';
import { Child, UserRole } from '../types';
import { TherapyTypeIcon } from '../components/TherapyTypeIcon';
import { GoalsTab } from '../components/GoalsTab';
import { MilestonesTab } from '../components/MilestonesTab';
import { HomePracticeTab } from '../components/HomePracticeTab';
import { EditChildModal } from '../components/EditChildModal';
import { calculateAge } from '../utils/ageCalculator';

interface ChildProfileProps {
  child: Child;
  userRole: UserRole;
  onBack: () => void;
  onUpdateChild: (updatedChild: Child) => void;
}

type Tab = 'goals' | 'milestones' | 'home-practice';

interface TabButtonProps {
  tabName: Tab;
  label: string;
  hasNotification?: boolean;
  isActive: boolean;
  onClick: (tabName: Tab) => void;
}

const TabButton: React.FC<TabButtonProps> = ({ tabName, label, hasNotification, isActive, onClick }) => (
    <button
      onClick={() => onClick(tabName)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-300 w-full relative ${
        isActive
          ? 'bg-rose-500 text-white shadow-md'
          : 'text-slate-600 hover:bg-slate-200'
      }`}
    >
      {label}
      {hasNotification && <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-sky-400 ring-2 ring-white"></span>}
    </button>
);


export const ChildProfile: React.FC<ChildProfileProps> = ({ child, userRole, onUpdateChild }) => {
  const [activeTab, setActiveTab] = useState<Tab>('goals');
  const [isEditing, setIsEditing] = useState(false);

  const { years: ageYears, months: ageMonths } = calculateAge(child.dob);

  const formatAge = (years: number, months: number): string => {
    const yearText = years > 0 ? `${years} year${years !== 1 ? 's' : ''}` : '';
    const monthText = months > 0 ? `${months} month${months !== 1 ? 's' : ''}` : '';
    if (yearText && monthText) return `${yearText}, ${monthText}`;
    return yearText || monthText || '0 months';
  };
  
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  const handleSaveChild = (data: { name: string; dob: string }) => {
    onUpdateChild({ ...child, ...data });
    setIsEditing(false);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'goals':
        return <GoalsTab child={child} userRole={userRole} onUpdateChild={onUpdateChild} />;
      case 'milestones':
        return <MilestonesTab child={child} userRole={userRole} onUpdateChild={onUpdateChild} />;
      case 'home-practice':
        return <HomePracticeTab child={child} userRole={userRole} onUpdateChild={onUpdateChild} />;
      default:
        return null;
    }
  };

  return (
    <div>
        <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-slate-200/80 mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
                 <div className="w-24 h-24 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-bold text-4xl shadow-inner flex-shrink-0">
                    {getInitials(child.name)}
                </div>
                <div className="flex-grow">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-800">{child.name}</h1>
                            <p className="text-md text-slate-500">
                                Age: {formatAge(ageYears, ageMonths)}
                            </p>
                        </div>
                        {userRole === UserRole.Clinician && (
                             <button onClick={() => setIsEditing(true)} className="p-1.5 text-slate-400 hover:text-sky-600 rounded-md">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" />
                                </svg>
                            </button>
                        )}
                    </div>
                    <div className="flex items-center flex-wrap gap-2 mt-4">
                        <span className="text-sm font-semibold text-slate-600">Therapies:</span>
                        {child.therapies.map(therapy => (
                        <div key={therapy} className="flex items-center bg-slate-100/80 text-slate-700 text-xs font-medium px-2 py-1 rounded-full">
                            <TherapyTypeIcon therapyType={therapy} className="w-3.5 h-3.5 mr-1.5" />
                            {therapy}
                        </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        <div className="mb-6">
            <div className="flex space-x-2 bg-white/70 p-1.5 rounded-lg border border-slate-200/80 shadow-sm max-w-lg mx-auto">
                <TabButton tabName="goals" label="Goals" isActive={activeTab === 'goals'} onClick={setActiveTab} />
                <TabButton tabName="milestones" label="Milestones" isActive={activeTab === 'milestones'} onClick={setActiveTab} />
                <TabButton tabName="home-practice" label="Home Practice" isActive={activeTab === 'home-practice'} onClick={setActiveTab} />
            </div>
        </div>

        <div>
            {renderTabContent()}
        </div>

        {isEditing && (
            <EditChildModal 
                child={child}
                onClose={() => setIsEditing(false)}
                onSave={handleSaveChild}
            />
        )}
    </div>
  );
};