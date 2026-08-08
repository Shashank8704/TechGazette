import React, { useState } from 'react';
import { UserProfile } from '../types';
import { SKILLS_MASTER } from '../data/skillsData';
import { X, SlidersHorizontal, Check, Save, Cpu } from 'lucide-react';

interface PreferencesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
}

export const PreferencesDrawer: React.FC<PreferencesDrawerProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSaveProfile,
}) => {
  const [formData, setFormData] = useState<UserProfile>({ ...userProfile });
  const [searchSkillQuery, setSearchSkillQuery] = useState('');

  if (!isOpen) return null;

  const toggleSkill = (skillName: string) => {
    setFormData(prev => {
      const exists = prev.selectedSkills.includes(skillName);
      const updated = exists
        ? prev.selectedSkills.filter(s => s !== skillName)
        : [...prev.selectedSkills, skillName];
      
      const newProfile = { ...prev, selectedSkills: updated };
      onSaveProfile(newProfile); // Real-time match update
      return newProfile;
    });
  };

  const handleDomainChange = (domain: 'ECE' | 'IT' | 'BOTH') => {
    const updated = { ...formData, domain };
    setFormData(updated);
    onSaveProfile(updated);
  };

  const categories = Array.from(new Set(SKILLS_MASTER.map(s => s.category)));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity">
      <div className="relative flex h-full w-full max-w-xl flex-col bg-[#F8F7F2] text-[#1a1a1a] shadow-2xl border-l border-black">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-black bg-black px-6 py-4 text-[#F8F7F2]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-[#F8F7F2]" />
            <h2 className="font-serif text-lg font-black italic text-white">
              Candidate Profile & Skill Preferences
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white hover:bg-[#333]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Candidate Name & Role */}
          <div className="space-y-4 border border-black bg-white p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <div>
              <label className="block text-xs font-mono font-bold uppercase text-black">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 w-full bg-[#f1f0ea] border border-black p-2 text-xs font-mono font-bold text-black focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase text-black">Target Role Title</label>
              <input
                type="text"
                value={formData.targetRole}
                onChange={e => setFormData({ ...formData, targetRole: e.target.value })}
                className="mt-1 w-full bg-[#f1f0ea] border border-black p-2 text-xs font-mono text-black focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>

            {/* Primary Domain Toggle */}
            <div>
              <label className="block text-xs font-mono font-bold uppercase text-black mb-2">
                Engineering Discipline & Domain
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['ECE', 'IT', 'BOTH'] as const).map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDomainChange(d)}
                    className={`border py-2 text-xs font-mono font-bold uppercase transition-all ${
                      formData.domain === d
                        ? 'border-black bg-black text-[#F8F7F2]'
                        : 'border-black bg-white text-black hover:bg-[#f1f0ea]'
                    }`}
                  >
                    {d === 'ECE' ? 'ECE Core' : d === 'IT' ? 'IT Software' : 'Cross-Domain'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Skill Selector Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-black pb-2">
              <h3 className="font-serif text-base font-black italic text-black flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-black" />
                <span>Technical Skill Selection ({formData.selectedSkills.length} Selected)</span>
              </h3>
            </div>

            <input
              type="text"
              value={searchSkillQuery}
              onChange={e => setSearchSkillQuery(e.target.value)}
              placeholder="Search skill (e.g. Verilog, Python, RTOS)..."
              className="w-full bg-white border border-black p-2 text-xs font-mono text-black placeholder-slate-500 focus:outline-none"
            />

            {categories.map(category => {
              const categorySkills = SKILLS_MASTER.filter(
                s => s.category === category &&
                (searchSkillQuery === '' || s.name.toLowerCase().includes(searchSkillQuery.toLowerCase()))
              );

              if (categorySkills.length === 0) return null;

              return (
                <div key={category} className="space-y-2">
                  <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-black border-b border-black/20 pb-1">
                    {category}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {categorySkills.map(skill => {
                      const isSelected = formData.selectedSkills.includes(skill.name);
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => toggleSkill(skill.name)}
                          className={`flex items-center justify-between border p-2 text-left text-xs font-mono transition-all ${
                            isSelected
                              ? 'border-black bg-black font-bold text-[#F8F7F2]'
                              : 'border-black bg-white text-black hover:bg-[#f1f0ea]'
                          }`}
                        >
                          <span className="truncate pr-1">{skill.name}</span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                              isSelected
                                ? 'border-[#F8F7F2] bg-[#F8F7F2] text-black'
                                : 'border-black bg-white'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="border-t border-black bg-black p-4 text-right">
          <button
            onClick={() => {
              onSaveProfile(formData);
              onClose();
            }}
            className="inline-flex items-center gap-2 bg-[#F8F7F2] text-black border border-black px-6 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white transition-all shadow-sm"
          >
            <Save className="h-4 w-4" />
            <span>Apply Profile & Update Matches</span>
          </button>
        </div>
      </div>
    </div>
  );
};

