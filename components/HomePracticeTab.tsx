import React, { useState } from 'react';
import { Child, GoalStatus, HomePracticeItem, HomePracticeSuggestion, UserRole } from '../types';
import { getHomePracticeSuggestions } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';

interface HomePracticeTabProps {
  child: Child;
  userRole: UserRole;
  onUpdateChild: (updatedChild: Child) => void;
}

export const HomePracticeTab: React.FC<HomePracticeTabProps> = ({ child, userRole, onUpdateChild }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedGoalId, setSelectedGoalId] = useState<string>('');
    
    // New state for staging and creating suggestions
    const [stagingSuggestions, setStagingSuggestions] = useState<HomePracticeSuggestion[]>([]);
    const [customTitle, setCustomTitle] = useState('');
    const [customDescription, setCustomDescription] = useState('');
    const [customMaterials, setCustomMaterials] = useState('');
    const [customVideoUrl, setCustomVideoUrl] = useState('');
    const [customImageUrl, setCustomImageUrl] = useState('');


    const activeGoals = child.goals.filter(g => g.status === GoalStatus.InProgress);

    const handleGenerateSuggestions = async () => {
        const goal = activeGoals.find(g => g.id === selectedGoalId);
        if (!goal) return;

        setIsLoading(true);
        setError(null);
        try {
            const suggestions: HomePracticeSuggestion[] = await getHomePracticeSuggestions(child, goal);
            setStagingSuggestions(prev => [...prev, ...suggestions]);
        } catch (err) {
            setError('Sorry, there was an error generating suggestions. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCustomImageUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleAddCustomSuggestion = (e: React.FormEvent) => {
        e.preventDefault();
        if (!customTitle.trim() || !customDescription.trim()) return;
        const newSuggestion: HomePracticeSuggestion = {
            title: customTitle,
            description: customDescription,
            materials: customMaterials.split(',').map(m => m.trim()).filter(Boolean),
            videoUrl: customVideoUrl.trim() || undefined,
            imageUrl: customImageUrl || undefined,
        };
        setStagingSuggestions(prev => [...prev, newSuggestion]);
        setCustomTitle('');
        setCustomDescription('');
        setCustomMaterials('');
        setCustomVideoUrl('');
        setCustomImageUrl('');
    };

    const handleRemoveSuggestion = (index: number) => {
        setStagingSuggestions(prev => prev.filter((_, i) => i !== index));
    };
    
    const handleSendToParent = () => {
        const goal = activeGoals.find(g => g.id === selectedGoalId);
        if (!goal || stagingSuggestions.length === 0) return;

        const newHomePracticeItem: HomePracticeItem = {
            id: `hp-${Date.now()}`,
            dateSent: new Date().toLocaleDateString('en-US'),
            goalDescription: goal.description,
            suggestions: stagingSuggestions,
            read: false,
        };
        onUpdateChild({ ...child, homePractice: [newHomePracticeItem, ...child.homePractice] });
        
        // Reset state
        setStagingSuggestions([]);
        setSelectedGoalId('');
        setError(null);
    };

    const toggleReadStatus = (itemId: string) => {
        const updatedHomePractice = child.homePractice.map(item => 
            item.id === itemId ? { ...item, read: !item.read } : item
        );
        onUpdateChild({ ...child, homePractice: updatedHomePractice });
    };

    const renderClinicianView = () => (
        <>
            <div className="bg-white/70 p-4 rounded-xl border border-slate-200/80 mb-6 shadow-sm">
                <h4 className="font-bold text-lg text-slate-800 mb-2">1. Select a Goal</h4>
                <select
                    value={selectedGoalId}
                    onChange={e => { setSelectedGoalId(e.target.value); setStagingSuggestions([]); setError(null); }}
                    className="w-full rounded-md border-slate-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm"
                >
                    <option value="">-- Select an Active Goal --</option>
                    {activeGoals.map(goal => (
                        <option key={goal.id} value={goal.id}>{goal.description}</option>
                    ))}
                </select>
            </div>
            
            {selectedGoalId && (
                <div className="bg-white/70 p-4 rounded-xl border border-slate-200/80 mb-6 shadow-sm animate-fade-in">
                    <h4 className="font-bold text-lg text-slate-800 mb-3">2. Create Suggestions</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* AI Generator */}
                        <div className="p-4 bg-purple-50/50 rounded-lg">
                            <h5 className="font-bold text-slate-700 flex items-center mb-2"><SparklesIcon className="w-5 h-5 mr-2 text-rose-500"/> Generate with AI</h5>
                            <p className="text-xs text-slate-500 mb-3">Get creative, play-based ideas.</p>
                             <button
                                onClick={handleGenerateSuggestions}
                                disabled={isLoading}
                                className="w-full px-4 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all disabled:bg-slate-400 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {isLoading ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : 'Get AI Suggestions'}
                            </button>
                             {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                        </div>
                        {/* Custom Form */}
                        <form onSubmit={handleAddCustomSuggestion} className="p-4 bg-sky-50/50 rounded-lg space-y-3">
                             <h5 className="font-bold text-slate-700 mb-2">Add Custom Idea</h5>
                             <input type="text" placeholder="Activity Title" value={customTitle} onChange={e => setCustomTitle(e.target.value)} required className="w-full text-sm rounded-md border-slate-300"/>
                             <textarea placeholder="Activity Description" value={customDescription} onChange={e => setCustomDescription(e.target.value)} required rows={2} className="w-full text-sm rounded-md border-slate-300"></textarea>
                             <input type="text" placeholder="Materials (comma-separated)" value={customMaterials} onChange={e => setCustomMaterials(e.target.value)} className="w-full text-sm rounded-md border-slate-300"/>
                             <input type="url" placeholder="Video URL (e.g., YouTube)" value={customVideoUrl} onChange={e => setCustomVideoUrl(e.target.value)} className="w-full text-sm rounded-md border-slate-300"/>
                             <div>
                                <label htmlFor="image-upload" className="block text-xs font-medium text-slate-600 mb-1">Upload Image (Optional)</label>
                                <input
                                    id="image-upload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                                />
                             </div>
                             {customImageUrl && (
                                <div className="mt-2 text-center">
                                    <img src={customImageUrl} alt="Image preview" className="max-h-24 inline-block rounded-md border p-1" />
                                </div>
                             )}
                             <button type="submit" className="w-full px-4 py-2 text-sm font-medium text-white bg-sky-500 rounded-lg hover:bg-sky-600 shadow-md !mt-4">Add Idea</button>
                        </form>
                    </div>
                </div>
            )}

            {stagingSuggestions.length > 0 && (
                <div className="bg-white/70 p-4 rounded-xl border border-slate-200/80 mb-6 shadow-sm animate-fade-in">
                    <h4 className="font-bold text-lg text-slate-800 mb-3">3. Review and Send</h4>
                    <div className="space-y-3 mb-4">
                        {stagingSuggestions.map((sug, index) => (
                             <div key={index} className="p-3 bg-slate-50 rounded-lg relative">
                                <button onClick={() => handleRemoveSuggestion(index)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                                <h5 className="font-bold text-sky-800">{sug.title}</h5>
                                <p className="text-sm text-slate-600 my-1 pr-4">{sug.description}</p>
                                {sug.materials.length > 0 && <p className="text-xs text-slate-500"><span className="font-semibold">Materials:</span> {sug.materials.join(', ')}</p>}
                                {sug.videoUrl && <p className="text-xs text-slate-500 truncate"><span className="font-semibold">Video:</span> {sug.videoUrl}</p>}
                                {sug.imageUrl && (
                                    <div className="flex items-center text-xs text-slate-500 mt-1">
                                        <span className="font-semibold mr-2">Image:</span>
                                        <img src={sug.imageUrl} alt="Thumbnail" className="h-10 w-10 rounded object-cover border" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-end space-x-2">
                        <button onClick={() => setStagingSuggestions([])} className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg">Clear All</button>
                        <button onClick={handleSendToParent} className="px-4 py-2 text-sm font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg shadow-md">Send Suggestions to Parent</button>
                    </div>
                </div>
            )}
        </>
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                 <div>
                    <h3 className="text-2xl font-bold text-slate-700">Home Practice</h3>
                    <p className="text-sm text-slate-500">Activities for parents to support therapy goals at home.</p>
                </div>
            </div>

            {userRole === UserRole.Clinician && renderClinicianView()}
            
            <div className="space-y-4">
                {child.homePractice.length > 0 ? child.homePractice.map(item => (
                    <details key={item.id} className="bg-white/70 rounded-xl border border-slate-200/80 shadow-sm" open={userRole === UserRole.Parent && !item.read}>
                        <summary className="p-4 cursor-pointer flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-slate-800">Sent: {item.dateSent}</p>
                                <p className="text-xs text-slate-500 mt-1">Related Goal: {item.goalDescription}</p>
                            </div>
                           {userRole === UserRole.Parent && (
                                <button onClick={(e) => { e.preventDefault(); toggleReadStatus(item.id); }} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${item.read ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-800'}`}>
                                    {item.read ? 'Mark as Unread' : 'Mark as Read'}
                                </button>
                           )}
                        </summary>
                         <div className="px-4 pt-4 pb-6 border-t border-slate-200/80 bg-slate-50/50">
                            <div className="space-y-4">
                                {item.suggestions.map((sug, index) => (
                                    <div key={index} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200/80">
                                        <h5 className="font-semibold text-md text-sky-800">{sug.title}</h5>
                                        <p className="text-sm text-slate-700 mt-2">{sug.description}</p>
                                        
                                        {sug.imageUrl && (
                                            <div className="mt-4">
                                                <img src={sug.imageUrl} alt={sug.title} className="rounded-lg w-full max-w-sm mx-auto shadow-md border border-slate-200" />
                                            </div>
                                        )}
                                        
                                        {sug.materials && sug.materials.length > 0 && (
                                            <div className="mt-4 pt-3 border-t border-slate-100">
                                                <h6 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Materials</h6>
                                                <ul className="mt-2 space-y-1.5">
                                                    {sug.materials.map((material, i) => (
                                                        <li key={i} className="flex items-start text-sm text-slate-600">
                                                            <svg className="w-4 h-4 mr-2 mt-0.5 text-rose-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                                            <span>{material}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {sug.videoUrl && (
                                            <div className="mt-4 pt-3 border-t border-slate-100">
                                                <h6 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Video Demonstration</h6>
                                                <a
                                                    href={sug.videoUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-sky-600 rounded-md hover:bg-sky-700 transition-colors shadow-sm"
                                                >
                                                    Watch Video
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                    </svg>
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                         </div>
                    </details>
                )) : (
                    <div className="text-center py-10 bg-white/70 rounded-xl border border-dashed">
                        <p className="text-slate-500">No home practice suggestions have been sent yet.</p>
                        {userRole === UserRole.Clinician && <p className="text-sm text-slate-400 mt-1">Use the generator above to create some!</p>}
                    </div>
                )}
            </div>
        </div>
    );
};