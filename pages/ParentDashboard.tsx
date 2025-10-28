import React from 'react';
import { Child, User } from '../types';
import { ChildCard } from '../components/ChildCard';

interface ParentDashboardProps {
  allChildren: Child[];
  currentUser: User;
  onSelectChild: (childId: string) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ allChildren, currentUser, onSelectChild }) => {
    const myChildren = allChildren.filter(child => child.parentEmail?.toLowerCase() === currentUser.email.toLowerCase());
    
    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Welcome, Parent!</h1>
                <p className="text-lg text-slate-600">Here is a look at your child's journey.</p>
            </div>
            
            {myChildren.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {myChildren.map(child => (
                        <ChildCard 
                            key={child.id} 
                            child={child} 
                            onSelect={() => onSelectChild(child.id)}
                            onInvite={() => {}} // Parents don't invite
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 px-6 bg-white/70 rounded-2xl shadow-md border border-slate-200/80 col-span-full mt-8 animate-fade-in">
                    <div className="w-16 h-16 bg-sky-100 rounded-full mx-auto flex items-center justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m5.231 13.5h-8.01a1.5 1.5 0 0 1-1.5-1.5v-2.25a1.5 1.5 0 0 1 1.5-1.5h11.01a1.5 1.5 0 0 1 1.5 1.5v2.25a1.5 1.5 0 0 1-1.5 1.5Z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-700">Your Dashboard is Ready!</h3>
                    <p className="text-slate-500 mt-2 max-w-md mx-auto">
                        Your child's profile will appear here as soon as it's shared by your clinician.
                    </p>
                    <div className="mt-6 bg-slate-50 p-4 rounded-lg text-sm text-slate-600 border border-slate-200 max-w-md mx-auto">
                        <p>
                            <span className="font-semibold">Have you been invited?</span> Make sure you signed up using the same email address that received the invitation. If you're still having trouble, please contact your therapy provider.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
