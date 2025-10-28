import React, { useState } from 'react';
import { Child } from '../types';

interface EditChildModalProps {
    child: Child;
    onClose: () => void;
    onSave: (data: { name: string; dob: string; }) => void;
}

export const EditChildModal: React.FC<EditChildModalProps> = ({ child, onClose, onSave }) => {
    const [name, setName] = useState(child.name);
    const [dob, setDob] = useState(child.dob);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setError("Child's name cannot be empty.");
            return;
        }
        if (!dob) {
            setError("Please enter a valid date of birth.");
            return;
        }
        setError('');
        onSave({ name, dob });
    };

    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg relative animate-slide-in-up" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Edit Child Information</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Child's First Name & Last Initial</label>
                            <input
                                type="text"
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                placeholder="e.g., Jane D."
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="dob" className="block text-sm font-medium text-slate-700">Date of Birth</label>
                            <input
                                type="date"
                                id="dob"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                                required
                                max={today}
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                            />
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-500 text-center mt-4">{error}</p>}
                    <div className="mt-8 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};