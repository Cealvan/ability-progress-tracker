import React, { useState } from 'react';
import { UserRole } from '../types';

interface AddUserModalProps {
    onClose: () => void;
    onSave: (email: string, role: UserRole) => void;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({ onClose, onSave }) => {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.Clinician);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!email.trim() || !email.includes('@')) {
            setError('Please enter a valid email address.');
            return;
        }

        setError('');
        onSave(email, role);
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg relative animate-slide-in-up" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Add New User</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">User's Email</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="new.user@example.com"
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                            />
                        </div>
                        <div>
                           <label htmlFor="role" className="block text-sm font-medium text-slate-700">Role</label>
                           <select
                                id="role"
                                value={role}
                                onChange={(e) => setRole(e.target.value as UserRole)}
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                           >
                                <option value={UserRole.Clinician}>Clinician</option>
                                <option value={UserRole.Admin}>Admin</option>
                           </select>
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-500 text-center mt-4">{error}</p>}
                    <div className="mt-8 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all">
                            Add User
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};