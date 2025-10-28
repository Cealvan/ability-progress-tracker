import React, { useState } from 'react';
import { Child } from '../types';

interface InviteParentModalProps {
    child: Child;
    onClose: () => void;
    onInviteSent: (email: string) => void;
}

export const InviteParentModal: React.FC<InviteParentModalProps> = ({ child, onClose, onInviteSent }) => {
    const [email, setEmail] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, this would trigger an API call to send an email.
        // For this demo, we'll just simulate it.
        alert(`Invitation for ${child.name} sent to ${email}. The parent can now sign up with this email.`);
        onInviteSent(email);
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md relative animate-slide-in-up" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">Invite Parent for {child.name}</h2>
                <p className="text-sm text-slate-500 mb-6">Enter the parent's email to send them a secure link to access {child.name}'s profile.</p>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Parent's Email</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="parent@example.com"
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                            />
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all">
                            Send Invite
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};