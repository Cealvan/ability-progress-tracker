import React, { useState } from 'react';
import { Child, ParentStatus, TherapyType } from '../types';
import { ChildCard } from '../components/ChildCard';
import { InviteParentModal } from '../components/InviteParentModal';
import { AddChildModal } from '../components/AddChildModal';

interface ClinicianDashboardProps {
  children: Child[];
  onSelectChild: (childId: string) => void;
  onUpdateChild: (child: Child) => Promise<void>;
  onAddNewChild: (newChildData: { name: string; dob: string; therapies: TherapyType[] }) => Promise<void>;
}

export const ClinicianDashboard: React.FC<ClinicianDashboardProps> = ({ children, onSelectChild, onUpdateChild, onAddNewChild }) => {
    const [invitingChild, setInvitingChild] = useState<Child | null>(null);
    const [isAddingChild, setIsAddingChild] = useState(false);

    const handleInvite = (child: Child) => {
        setInvitingChild(child);
    };

    const handleInviteSent = async (email: string) => {
        if (invitingChild) {
            const updatedChild = { 
                ...invitingChild, 
                parentStatus: ParentStatus.Invited, 
                parentEmail: email 
            };
            await onUpdateChild(updatedChild);
            setInvitingChild(null);
        }
    };
    
    const handleSaveNewChild = async (data: { name: string; dob: string; therapies: TherapyType[] }) => {
        await onAddNewChild(data);
        setIsAddingChild(false);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Clinician Dashboard</h1>
                    <p className="text-lg text-slate-600">Overview of your clients.</p>
                </div>
                <button 
                    onClick={() => setIsAddingChild(true)}
                    className="px-4 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all flex items-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Child
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {children.map(child => (
                    <ChildCard 
                        key={child.id} 
                        child={child} 
                        onSelect={() => onSelectChild(child.id)}
                        onInvite={() => handleInvite(child)}
                    />
                ))}
            </div>
            {invitingChild && (
                <InviteParentModal 
                    child={invitingChild}
                    onClose={() => setInvitingChild(null)}
                    onInviteSent={handleInviteSent}
                />
            )}
            {isAddingChild && (
                <AddChildModal 
                    onClose={() => setIsAddingChild(false)}
                    onSave={handleSaveNewChild}
                />
            )}
        </div>
    );
};