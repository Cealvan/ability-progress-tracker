import React from 'react';
import { LogoIcon } from './icons/LogoIcon';
import { UserRole } from '../types';

interface HeaderProps {
  onBack?: () => void;
  userRole?: UserRole;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onBack, userRole, onLogout }) => {
  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-md sticky top-0 z-20 border-b border-slate-200/80">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <LogoIcon className="h-8 w-8 text-rose-500" />
            <span className="text-xl font-bold text-slate-800 tracking-tight">
              Ability Progress Tracker
            </span>
          </div>
          <div className="flex items-center space-x-4">
            {userRole && (
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${userRole === UserRole.Clinician ? 'bg-sky-100 text-sky-800' : 'bg-rose-100 text-rose-800'}`}>
                {userRole} View
              </span>
            )}
            {onBack ? (
              <button
                onClick={onBack}
                className="flex items-center text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Dashboard
              </button>
            ) : onLogout && (
               <button
                onClick={onLogout}
                className="text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};