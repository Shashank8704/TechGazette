import React from 'react';
import { DomainType, ViewMode, UserProfile } from '../types';
import { Newspaper, Briefcase, Cpu, Code2, SlidersHorizontal, RefreshCw, Cloud, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  currentDomain: DomainType;
  onDomainChange: (domain: DomainType) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  userProfile: UserProfile;
  onOpenPreferences: () => void;
  onOpenAuthModal: () => void;
  onRefreshPipeline: () => void;
  isRefreshing: boolean;
  matchCountInfo?: { topMatch: number; totalJobs: number };
}

export const Header: React.FC<HeaderProps> = ({
  currentDomain,
  onDomainChange,
  viewMode,
  onViewModeChange,
  userProfile,
  onOpenPreferences,
  onOpenAuthModal,
  onRefreshPipeline,
  isRefreshing,
  matchCountInfo,
}) => {
  const { user } = useAuth();
  const currentDateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="bg-[#F8F7F2] text-[#1a1a1a] border-b border-black select-none">
      {/* Top Issue & Volume Masthead Metadata */}
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-2">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between mb-2">
          <div className="flex flex-col text-[#1a1a1a]">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em]">Volume XIV · Issue 284</span>
            <span className="text-xs font-semibold">{currentDateStr}</span>
          </div>

          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tighter leading-none italic text-[#1a1a1a]">
              TechGazette
            </h1>
          </div>

          <div className="flex flex-col items-end">
            <div className="bg-black text-[#F8F7F2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest mb-1 shadow-sm">
              Career Hub Edition
            </div>
            <span className="text-xs font-medium text-slate-700">ECE & IT Unified Feed</span>
          </div>
        </div>

        {/* Double Border Newspaper Divider */}
        <div className="newspaper-divider pt-2">
          <div className="flex flex-wrap items-center justify-between border-b border-black pb-2 text-[11px] font-bold uppercase gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                onClick={() => onViewModeChange('newspaper')}
                id="nav-tab-newspaper"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold transition-all border ${
                  viewMode === 'newspaper'
                    ? 'bg-black text-[#F8F7F2] border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white text-black border-black hover:bg-[#f1f0ea]'
                }`}
              >
                <Newspaper className="h-3.5 w-3.5" />
                <span>Editorial Gazette</span>
              </button>

              <button
                onClick={() => onViewModeChange('job_matrix')}
                id="nav-tab-job-matrix"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold transition-all border ${
                  viewMode === 'job_matrix'
                    ? 'bg-black text-[#F8F7F2] border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white text-black border-black hover:bg-[#f1f0ea]'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5 text-yellow-500" />
                <span>Fresher Job Matrix</span>
              </button>

              <button
                onClick={() => onViewModeChange('learning_hub')}
                id="nav-tab-learning-hub"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold transition-all border ${
                  viewMode === 'learning_hub'
                    ? 'bg-black text-[#F8F7F2] border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white text-black border-black hover:bg-[#f1f0ea]'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5 text-blue-600" />
                <span>Trusted Sources & Docs</span>
              </button>

              <button
                onClick={() => onViewModeChange('ai_mentor')}
                id="nav-tab-ai-mentor"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold transition-all border ${
                  viewMode === 'ai_mentor'
                    ? 'bg-black text-[#F8F7F2] border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-yellow-400 text-black border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-300'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Gemini AI Mentor</span>
              </button>

              <button
                onClick={() => onViewModeChange('skill_workbench')}
                id="nav-tab-skill-workbench"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold transition-all border ${
                  viewMode === 'skill_workbench'
                    ? 'bg-black text-[#F8F7F2] border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-white text-black border-black hover:bg-[#f1f0ea]'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>Skill Matcher</span>
              </button>

              <button
                onClick={() => onViewModeChange('python_pipeline')}
                id="nav-tab-python-pipeline"
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold transition-all border ${
                  viewMode === 'python_pipeline'
                    ? 'bg-black text-[#F8F7F2] border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'bg-[#e2e2d9] text-black border-black hover:bg-[#d8d8cb]'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Python Pipeline</span>
              </button>
            </div>

            {/* Action Buttons: Cloud Auth & Profile Preferences */}
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAuthModal}
                id="header-cloud-auth-btn"
                className={`flex items-center gap-1.5 border border-black px-3 py-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all text-xs font-bold font-mono ${
                  user ? 'bg-black text-[#F8F7F2]' : 'bg-white text-black hover:bg-[#f1f0ea]'
                }`}
              >
                <Cloud className="h-3.5 w-3.5" />
                <span>{user ? (user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Cloud Active') : 'Cloud Account'}</span>
                {user && <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>}
              </button>

              <button
                onClick={onOpenPreferences}
                id="header-profile-drawer-btn"
                className="flex items-center gap-2 bg-white border border-black px-3 py-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-[#f1f0ea] transition-all text-xs font-bold"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-black" />
                <span>{userProfile.name} ({userProfile.selectedSkills.length} Skills)</span>
                {matchCountInfo && (
                  <span className="bg-green-700 text-white text-[10px] px-1.5 py-0.2 rounded font-mono">
                    {matchCountInfo.topMatch}% MATCH
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Trending Skills Ticker Bar in High-Density Black */}
      <div className="bg-black text-[#F8F7F2] py-1.5 px-4 flex flex-wrap items-center justify-between gap-4 text-[10px] font-mono whitespace-nowrap">
        <div className="flex items-center gap-6 overflow-x-auto py-0.5">
          <span className="flex items-center gap-1.5 font-bold text-red-500 uppercase tracking-wider shrink-0">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
            TRENDING SKILLS:
          </span>
          <div className="flex gap-6 text-[#F8F7F2]/90">
            <span>SystemVerilog (+18.4%)</span>
            <span>RTOS Architecture (+12.1%)</span>
            <span>React 18 (+9.3%)</span>
            <span>PyTorch 2.0 (+24.0%)</span>
            <span>Kubernetes (+15.2%)</span>
            <span>FPGA Prototyping (+7.8%)</span>
          </div>
        </div>

        {/* Ingest RSS Button & Domain Filters */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 border-r border-white/20 pr-3">
            {(['ALL', 'ECE', 'IT', 'DATA_AI'] as DomainType[]).map(domain => (
              <button
                key={domain}
                onClick={() => onDomainChange(domain)}
                className={`px-2 py-0.5 text-[10px] font-bold uppercase transition-all ${
                  currentDomain === domain
                    ? 'bg-[#F8F7F2] text-black'
                    : 'text-[#F8F7F2]/70 hover:text-white'
                }`}
              >
                {domain === 'ALL' ? 'ALL' : domain === 'ECE' ? 'ECE' : domain === 'IT' ? 'IT' : 'AI'}
              </button>
            ))}
          </div>

          <button
            onClick={onRefreshPipeline}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 bg-[#F8F7F2] text-black px-2.5 py-0.5 text-[10px] font-bold uppercase border border-black hover:bg-white disabled:opacity-50 transition-all"
            title="Trigger live RSS & pipeline re-ingestion"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Ingesting...' : 'Ingest Feed'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

