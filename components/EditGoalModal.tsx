import React, { useState, useEffect } from 'react';
import { Goal, GoalStatus, TherapyType } from '../types';
import { GOAL_TEMPLATES_BY_TYPE, GoalTemplate } from '../data/goalTemplates';

interface EditGoalModalProps {
    goal: Goal | null;
    onClose: () => void;
    onSave: (goal: Goal) => void;
    therapies: TherapyType[];
}

export const EditGoalModal: React.FC<EditGoalModalProps> = ({ goal, onClose, onSave, therapies }) => {
    const [description, setDescription] = useState('');
    const [therapyType, setTherapyType] = useState<TherapyType>(therapies[0] || TherapyType.Speech);
    const [targetDate, setTargetDate] = useState('');
    const [status, setStatus] = useState<GoalStatus>(GoalStatus.InProgress);
    const [selectedTemplateTab, setSelectedTemplateTab] = useState<TherapyType>(therapies[0] || TherapyType.Speech);

    useEffect(() => {
        if (goal) {
            setDescription(goal.description);
            setTherapyType(goal.therapyType);
            setTargetDate(goal.targetDate);
            setStatus(goal.status);
        } else {
            // Reset fields for new goal
            setDescription('');
            const sixMonthsFromNow = new Date();
            sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
            setTargetDate(sixMonthsFromNow.toISOString().split('T')[0]);
            setStatus(GoalStatus.InProgress);
            if (therapies.length > 0) {
                setTherapyType(therapies[0]);
                setSelectedTemplateTab(therapies[0]);
            }
        }
    }, [goal, therapies]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description.trim()) return;

        const goalData: Goal = {
            id: goal?.id || `goal-${Date.now()}`,
            description,
            therapyType,
            targetDate,
            status,
            progressNotes: goal?.progressNotes || []
        };
        onSave(goalData);
    };
    
    const handleSelectTemplate = (template: GoalTemplate) => {
        setDescription(template.description);
        setTherapyType(selectedTemplateTab);
    };

    const renderTemplateSelector = () => {
        if (goal) return null; // Only show for new goals

        return (
            <div className="mb-6">
                <h3 className="text-md font-semibold text-slate-600 mb-3">Start from a template</h3>
                <div className="border border-slate-200 rounded-lg bg-slate-50/50 p-3">
                    <div className="flex space-x-1 border-b border-slate-200/80 mb-3">
                        {therapies.map(t => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setSelectedTemplateTab(t)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-t-md -mb-px border-x border-t transition-colors ${
                                    selectedTemplateTab === t
                                        ? 'bg-white text-rose-600 border-slate-200'
                                        : 'text-slate-500 hover:bg-slate-100 border-transparent'
                                }`}
                            >
                                {t.replace(' Therapy', '')}
                            </button>
                        ))}
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {(GOAL_TEMPLATES_BY_TYPE[selectedTemplateTab] || []).map((template, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleSelectTemplate(template)}
                                className="w-full text-left p-2 rounded-md bg-white hover:bg-rose-50 border border-slate-200/80 text-sm text-slate-700 transition-all shadow-sm hover:shadow-md hover:border-rose-200"
                            >
                                {template.description}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="relative text-center my-4">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center">
                        <span className="bg-white px-2 text-sm text-slate-400">OR</span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg relative animate-slide-in-up" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">{goal ? 'Edit Goal' : 'Add New Goal'}</h2>

                {renderTemplateSelector()}
                
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-slate-700">{goal ? 'Goal Description' : 'Write a custom goal'}</label>
                            <textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                rows={3}
                                placeholder="e.g., Will use 2-word phrases to request items..."
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="therapyType" className="block text-sm font-medium text-slate-700">Therapy Type</label>
                            <select
                                id="therapyType"
                                value={therapyType}
                                onChange={(e) => setTherapyType(e.target.value as TherapyType)}
                                className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                            >
                                {therapies.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="targetDate" className="block text-sm font-medium text-slate-700">Target Date</label>
                                <input
                                    type="date"
                                    id="targetDate"
                                    value={targetDate}
                                    onChange={(e) => setTargetDate(e.target.value)}
                                    required
                                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="status" className="block text-sm font-medium text-slate-700">Status</label>
                                <select
                                    id="status"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as GoalStatus)}
                                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                                >
                                    {Object.values(GoalStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all">
                            {goal ? 'Save Changes' : 'Add Goal'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
