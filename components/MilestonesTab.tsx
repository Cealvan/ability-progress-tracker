import React, { useState, useMemo } from 'react';
import { Child, UserRole } from '../types';
import { MILESTONES_BY_AGE } from '../data/milestones';
import { calculateAge } from '../utils/ageCalculator';

interface MilestonesTabProps {
  child: Child;
  userRole: UserRole;
  onUpdateChild: (updatedChild: Child) => void;
}

const ALL_CATEGORIES = Array.from(new Set(MILESTONES_BY_AGE.flatMap(g => g.categories.map(c => c.name))));

export const MilestonesTab: React.FC<MilestonesTabProps> = ({ child, userRole, onUpdateChild }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  
  const handleMilestoneToggle = (milestoneId: string) => {
    const updatedMilestones = child.milestones.map(m =>
      m.id === milestoneId ? { ...m, achieved: !m.achieved } : m
    );
    onUpdateChild({ ...child, milestones: updatedMilestones });
  };
  
  const ageInMonths = useMemo(() => {
    const { years, months } = calculateAge(child.dob);
    return (years * 12) + months;
  }, [child.dob]);

  const isCurrentAgeCategory = (ageCategory: string) => {
    const ageParts = ageCategory.split(' ')[0].split('-');
    const lowerAgeNum = parseInt(ageParts[0]);
    const upperAgeNum = parseInt(ageParts[1] || ageParts[0]);
    const ageUnit = ageCategory.split(' ')[1];
    
    let lowerBoundMonths = 0;
    let upperBoundMonths = 0;

    if (ageUnit.startsWith('Month')) {
        lowerBoundMonths = lowerAgeNum;
        upperBoundMonths = upperAgeNum + 1;
    } else if (ageUnit.startsWith('Year')) {
        lowerBoundMonths = lowerAgeNum * 12;
        upperBoundMonths = (upperAgeNum + 1) * 12;
    }
    
    return ageInMonths >= lowerBoundMonths && ageInMonths < upperBoundMonths;
  }
  
  const filteredMilestones = useMemo(() => {
    return MILESTONES_BY_AGE.map(ageGroup => {
        const categories = ageGroup.categories
            .map(category => {
                if (categoryFilter && category.name !== categoryFilter) {
                    return null;
                }
                const items = category.items.filter(item => 
                    item.toLowerCase().includes(searchTerm.toLowerCase())
                );
                return items.length > 0 ? { ...category, items } : null;
            })
            .filter((c): c is NonNullable<typeof c> => c !== null);
        return categories.length > 0 ? { ...ageGroup, categories } : null;
    }).filter((ag): ag is NonNullable<typeof ag> => ag !== null);
  }, [searchTerm, categoryFilter]);


  return (
    <div>
      <h3 className="text-2xl font-bold text-slate-700 mb-1">Developmental Milestones</h3>
      <p className="text-sm text-slate-500 mb-4">Based on CDC & AAP guidelines. The highlighted section indicates milestones typical for {child.name}'s current age.</p>
      
      <div className="sticky top-[72px] bg-white/50 backdrop-blur-sm p-4 rounded-xl border border-slate-200/80 z-10 mb-6">
        <input
            type="text"
            placeholder="Search milestones..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 mb-3"
        />
        <div className="flex flex-wrap gap-2">
            <button onClick={() => setCategoryFilter(null)} className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${!categoryFilter ? 'bg-rose-500 text-white' : 'bg-white text-slate-600 border hover:bg-slate-100'}`}>All</button>
            {ALL_CATEGORIES.map(cat => (
                 <button key={cat} onClick={() => setCategoryFilter(cat)} className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${categoryFilter === cat ? 'bg-rose-500 text-white' : 'bg-white text-slate-600 border hover:bg-slate-100'}`}>{cat}</button>
            ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredMilestones.map(ageGroup => {
          const { total, achieved } = useMemo(() => {
              const originalAgeGroup = MILESTONES_BY_AGE.find(ag => ag.age === ageGroup.age);
              if (!originalAgeGroup) return { total: 0, achieved: 0 };

              let total = 0;
              let achieved = 0;
              originalAgeGroup.categories.forEach(category => {
                  category.items.forEach(itemDesc => {
                      total++;
                      const milestone = child.milestones.find(m => m.description === itemDesc && m.ageCategory === ageGroup.age);
                      if (milestone?.achieved) {
                          achieved++;
                      }
                  });
              });
              return { total, achieved };
          }, [ageGroup.age, child.milestones]);

          const progressPercent = total > 0 ? (achieved / total) * 100 : 0;
          
          return (
            <details key={ageGroup.age} open={isCurrentAgeCategory(ageGroup.age)} className={`bg-white/70 rounded-xl border border-slate-200/80 transition-all duration-300 ${isCurrentAgeCategory(ageGroup.age) ? 'shadow-lg' : 'shadow-sm'}`}>
              <summary className="p-4 cursor-pointer flex justify-between items-center">
                <div className="flex-grow pr-4">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-lg font-bold text-slate-800">{ageGroup.age}</h4>
                    <span className="text-sm font-semibold text-slate-500">{achieved} / {total} Achieved</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                    <div className="bg-rose-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-slate-500 transform transition-transform duration-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className={`p-4 border-t border-slate-200/80 ${isCurrentAgeCategory(ageGroup.age) ? 'bg-purple-50/50' : ''}`}>
                <div className="space-y-4">
                  {ageGroup.categories.map(category => (
                    <div key={category.name}>
                      <h5 className="font-semibold text-sky-700 mb-2">{category.name}</h5>
                      <ul className="space-y-2">
                        {category.items.map(itemDesc => {
                          const milestone = child.milestones.find(m => m.description === itemDesc && m.ageCategory === ageGroup.age);
                          if (!milestone) return null;
                          
                          return (
                            <li key={milestone.id} className="flex items-center">
                              <input
                                type="checkbox"
                                id={milestone.id}
                                checked={milestone.achieved}
                                onChange={() => handleMilestoneToggle(milestone.id)}
                                disabled={userRole === UserRole.Clinician}
                                className="h-5 w-5 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
                              />
                              <label htmlFor={milestone.id} className="ml-3 text-sm text-slate-700 cursor-pointer">
                                {milestone.description}
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          )
        })}
      </div>
       {userRole === UserRole.Parent && (
        <p className="text-xs text-slate-400 mt-6 italic text-center">You can check off milestones as your child achieves them.</p>
      )}
      {userRole === UserRole.Clinician && (
        <p className="text-xs text-slate-400 mt-6 italic text-center">Milestone tracking is managed by the parent. This view is read-only.</p>
      )}
    </div>
  );
};