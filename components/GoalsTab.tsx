import React, { useState } from 'react';
import { Child, Goal, ProgressNote, UserRole, GoalStatus } from '../types';
import { TherapyTypeIcon } from './TherapyTypeIcon';
import { ProgressChart } from './ProgressChart';
import { EditGoalModal } from './EditGoalModal';

interface GoalsTabProps {
  child: Child;
  userRole: UserRole;
  onUpdateChild: (updatedChild: Child) => void;
}

export const GoalsTab: React.FC<GoalsTabProps> = ({ child, userRole, onUpdateChild }) => {
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
    const [isAddingGoal, setIsAddingGoal] = useState(false);
    const [addingProgressToGoal, setAddingProgressToGoal] = useState<Goal | null>(null);
    const [progressRating, setProgressRating] = useState(50);

    const handleSaveGoal = (goalToSave: Goal) => {
        let updatedGoals;
        if (child.goals.find(g => g.id === goalToSave.id)) {
            updatedGoals = child.goals.map(g => g.id === goalToSave.id ? goalToSave : g);
        } else {
            updatedGoals = [...child.goals, goalToSave];
        }
        onUpdateChild({ ...child, goals: updatedGoals });
        setEditingGoal(null);
        setIsAddingGoal(false);
    };

    const handleAddProgress = (e: React.FormEvent, goalId: string) => {
        e.preventDefault();
        
        const newNote: ProgressNote = {
            id: `note-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            progressRating: progressRating,
        };

        const updatedGoals = child.goals.map(g => {
            if (g.id === goalId) {
                return { ...g, progressNotes: [...g.progressNotes, newNote] };
            }
            return g;
        });

        onUpdateChild({ ...child, goals: updatedGoals });
        setAddingProgressToGoal(null);
        setProgressRating(50);
    };

    const renderProgressForm = (goal: Goal) => {
        if (addingProgressToGoal?.id !== goal.id || userRole !== UserRole.Clinician) return null;
        
        return (
            <form onSubmit={(e) => handleAddProgress(e, goal.id)} className="mt-4 p-4 bg-sky-50 rounded-lg animate-fade-in">
                <h5 className="text-sm font-bold text-sky-800 mb-2">Add Progress Update</h5>
                <div className="flex items-center">
                    <label htmlFor="progress-rating" className="text-sm font-medium text-slate-700 mr-3">Progress %:</label>
                    <input 
                        id="progress-rating"
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={progressRating}
                        onChange={e => setProgressRating(parseInt(e.target.value, 10))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="font-semibold text-sky-700 w-12 text-right">{progressRating}%</span>
                </div>
                <div className="flex justify-end space-x-2 mt-3">
                    <button type="button" onClick={() => setAddingProgressToGoal(null)} className="px-3 py-1 text-xs font-medium text-slate-700 bg-slate-200 rounded-md hover:bg-slate-300">Cancel</button>
                    <button type="submit" className="px-3 py-1 text-xs font-medium text-white bg-sky-500 rounded-md hover:bg-sky-600">Save Update</button>
                </div>
            </form>
        );
    }
    
    const getStatusClass = (status: GoalStatus) => {
        switch(status) {
            case GoalStatus.Achieved: return 'bg-emerald-100 text-emerald-800';
            case GoalStatus.OnHold: return 'bg-amber-100 text-amber-800';
            default: return 'bg-sky-100 text-sky-800';
        }
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-slate-700">Therapy Goals</h3>
                    <p className="text-sm text-slate-500">Long-term objectives for {child.name}.</p>
                </div>
                {userRole === UserRole.Clinician && (
                    <button onClick={() => setIsAddingGoal(true)} className="px-4 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Goal
                    </button>
                )}
            </div>
            <div className="space-y-6">
                {child.goals.map(goal => (
                    <div key={goal.id} className="bg-white/70 rounded-xl shadow-md p-5 border border-slate-200/80">
                        <div className="flex justify-between items-start">
                           <div>
                                <div className="flex items-center space-x-3 mb-2">
                                    <TherapyTypeIcon therapyType={goal.therapyType} className="w-5 h-5 text-rose-500" />
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusClass(goal.status)}`}>{goal.status}</span>
                                </div>
                                <p className="text-slate-700 font-medium">{goal.description}</p>
                                <p className="text-xs text-slate-400 mt-1">Target: {new Date(goal.targetDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
                           </div>
                           {userRole === UserRole.Clinician && (
                                <button onClick={() => setEditingGoal(goal)} className="p-1.5 text-slate-400 hover:text-sky-600 rounded-md">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" />
                                    </svg>
                                </button>
                           )}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-200/80">
                            <h4 className="text-sm font-semibold text-slate-600 mb-3">Progress History</h4>
                            {goal.progressNotes.length > 0 ? (
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1 space-y-2">
                                        {[...goal.progressNotes].reverse().map(note => (
                                            <div key={note.id} className="text-xs p-2 bg-slate-50 rounded-md flex justify-between items-center">
                                                <span className="font-semibold text-slate-700">{new Date(note.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</span>
                                                <span className="font-bold text-sky-700">Progress: {note.progressRating}%</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="md:w-1/3 flex justify-center items-center">
                                       <ProgressChart notes={goal.progressNotes} />
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-400 italic">No progress has been recorded yet.</p>
                            )}

                             {userRole === UserRole.Clinician && addingProgressToGoal?.id !== goal.id && (
                                <button onClick={() => setAddingProgressToGoal(goal)} className="mt-3 text-xs font-bold text-sky-600 hover:text-sky-800">
                                    + Add Progress
                                </button>
                            )}
                            {renderProgressForm(goal)}
                        </div>
                    </div>
                ))}
            </div>
            {(isAddingGoal || editingGoal) && (
                <EditGoalModal 
                    goal={editingGoal}
                    onClose={() => { setEditingGoal(null); setIsAddingGoal(false); }}
                    onSave={handleSaveGoal}
                    therapies={child.therapies}
                />
            )}
        </div>
    );
};