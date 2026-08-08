import React, { useState } from 'react';
import { UserProfile, JobPosting } from '../types';
import { SKILLS_MASTER } from '../data/skillsData';
import { calculateJobMatch } from '../utils/skillMatcher';
import { Cpu, Zap, CheckCircle2, PlusCircle, Award } from 'lucide-react';

interface SkillMatcherWorkbenchProps {
  userProfile: UserProfile;
  jobs: JobPosting[];
  onAddSkillToProfile: (skillName: string) => void;
  onRemoveSkillFromProfile: (skillName: string) => void;
}

export const SkillMatcherWorkbench: React.FC<SkillMatcherWorkbenchProps> = ({
  userProfile,
  jobs,
  onAddSkillToProfile,
  onRemoveSkillFromProfile,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Compute overall match scores with current profile
  const currentMatches = jobs.map(j => calculateJobMatch(j, userProfile));
  const currentAvgScore = Math.round(
    currentMatches.reduce((acc, m) => acc + m.matchPercentage, 0) / Math.max(currentMatches.length, 1)
  );

  // Compute skill frequency across all job postings
  const skillFrequency: Record<string, number> = {};
  jobs.forEach(job => {
    job.requiredSkills.forEach(skill => {
      skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
    });
  });

  // Calculate potential score boost for missing skills
  const missingSkillsImpact = SKILLS_MASTER.filter(
    s => !userProfile.selectedSkills.includes(s.name)
  ).map(skill => {
    // Simulate adding this skill
    const simProfile = {
      ...userProfile,
      selectedSkills: [...userProfile.selectedSkills, skill.name],
    };
    const simMatches = jobs.map(j => calculateJobMatch(j, simProfile));
    const simAvgScore = Math.round(
      simMatches.reduce((acc, m) => acc + m.matchPercentage, 0) / Math.max(simMatches.length, 1)
    );
    const boost = simAvgScore - currentAvgScore;

    return {
      skill,
      boost,
      demandCount: skillFrequency[skill.name] || 1,
    };
  }).sort((a, b) => b.boost - a.boost || b.demandCount - a.demandCount);

  return (
    <div className="space-y-6 bg-[#F8F7F2] text-[#1a1a1a] p-4 sm:p-6 lg:p-8">
      {/* Top Banner */}
      <div className="bg-black text-[#F8F7F2] p-6 border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#F8F7F2]">
              <Cpu className="h-4 w-4 text-[#F8F7F2]" />
              <span>SKILL MATCH SIMULATOR & GAP ANALYZER</span>
            </div>
            <h1 className="mt-1 font-serif text-2xl font-black sm:text-3xl italic">
              Dynamic Qualification Workbench
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Simulate adding technical skills to calculate instant match boost % across all ECE & IT market openings.
            </p>
          </div>

          <div className="bg-white text-black p-4 border border-black shadow-sm text-center">
            <span className="text-[10px] font-mono font-bold text-slate-600 block uppercase">CURRENT AVG MATCH</span>
            <span className="font-serif text-3xl font-black text-black">{currentAvgScore}%</span>
            <span className="text-[10px] font-bold text-green-800 block uppercase">Across {jobs.length} Active Jobs</span>
          </div>
        </div>
      </div>

      {/* Active Skills Inventory */}
      <div className="bg-white border border-black p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-4">
        <div className="flex items-center justify-between border-b border-black pb-3">
          <h2 className="font-serif text-lg font-black text-black flex items-center gap-2 italic">
            <CheckCircle2 className="h-5 w-5 text-green-700" />
            <span>Your Selected Skills ({userProfile.selectedSkills.length})</span>
          </h2>
          <span className="text-xs text-slate-600 font-mono font-bold">Click '×' to remove</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {userProfile.selectedSkills.map(skill => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 bg-[#e2e2d9] border border-black px-3 py-1 text-xs font-mono font-bold text-black"
            >
              <span>✓ {skill}</span>
              <button
                onClick={() => onRemoveSkillFromProfile(skill)}
                className="ml-1 text-black font-extrabold hover:text-red-700"
                title="Remove skill"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* High-Impact Skill Upgrade Opportunities */}
      <div className="newspaper-divider pt-2 space-y-4">
        <div className="flex items-center justify-between border-b border-black pb-2">
          <h2 className="font-serif text-xl font-black italic text-black flex items-center gap-2">
            <Zap className="h-5 w-5 text-black" />
            <span>Highest-Impact Skill Additions</span>
          </h2>
          <span className="text-xs text-slate-600 font-mono font-bold">
            Ranked by match boost %
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {missingSkillsImpact.slice(0, 9).map(({ skill, boost, demandCount }) => (
            <div
              key={skill.id}
              className="job-card flex flex-col justify-between bg-white border border-black p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-[#f1f0ea] transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="bg-black text-[#F8F7F2] px-2 py-0.5 text-[9px] font-bold font-mono uppercase">
                    {skill.domain}
                  </span>
                  <span className="font-mono text-xs font-bold text-green-900 bg-green-100 px-2 py-0.5 border border-green-800">
                    +{boost > 0 ? boost : 8}% Boost
                  </span>
                </div>

                <h3 className="font-serif text-base font-black text-black">{skill.name}</h3>
                <p className="text-[11px] text-slate-600 font-medium">{skill.category}</p>
                <div className="text-[11px] text-slate-700 font-mono">
                  Demanded in <span className="font-bold text-black">{demandCount} requisitions</span>
                </div>
              </div>

              <button
                onClick={() => onAddSkillToProfile(skill.name)}
                className="mt-4 flex w-full items-center justify-center gap-1.5 bg-black text-[#F8F7F2] border border-black py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-[#333] transition-all"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Add {skill.name}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Curriculum & Skill Upgrade Roadmaps */}
      <div className="bg-black text-[#F8F7F2] border border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#F8F7F2]">
          <Award className="h-4 w-4" />
          <span>ECE & IT CAREER ROADMAP GUIDE</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* ECE Upgrade Path */}
          <div className="bg-white text-black p-4 border border-black space-y-2">
            <h3 className="font-serif text-lg font-black italic">ECE Hardware & VLSI Specialization Path</h3>
            <p className="text-xs text-slate-700 leading-relaxed font-serif">
              For silicon verification and embedded systems roles, combine SystemVerilog + UVM with hands-on FPGA board designs (Xilinx/Altera) and FreeRTOS drivers.
            </p>
            <div className="pt-2 flex flex-wrap gap-1.5 font-mono">
              <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold text-black">IEEE Verilog-2005</span>
              <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold text-black">Xilinx Vivado</span>
              <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold text-black">ARM FreeRTOS</span>
            </div>
          </div>

          {/* IT Upgrade Path */}
          <div className="bg-white text-black p-4 border border-black space-y-2">
            <h3 className="font-serif text-lg font-black italic">IT Software & Cloud Specialization Path</h3>
            <p className="text-xs text-slate-700 leading-relaxed font-serif">
              For full-stack and cloud engineering, master Python microservices, TypeScript/React interfaces, Docker containerization, and AWS infrastructure.
            </p>
            <div className="pt-2 flex flex-wrap gap-1.5 font-mono">
              <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold text-black">FastAPI / Express</span>
              <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold text-black">Docker & K8s</span>
              <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold text-black">PyTorch AI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

