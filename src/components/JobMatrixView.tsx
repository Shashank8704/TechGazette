import React, { useState } from 'react';
import { JobPosting, UserProfile, WorkType } from '../types';
import { calculateJobMatch } from '../utils/skillMatcher';
import { Search, Briefcase, MapPin, DollarSign, ExternalLink, CheckCircle2, AlertTriangle, SlidersHorizontal, Building2, Bookmark, RefreshCw, Radio, Send, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface JobMatrixViewProps {
  jobs: JobPosting[];
  userProfile: UserProfile;
  onOpenPreferences: () => void;
  onSelectJobForDetail: (job: JobPosting) => void;
  onNavigateToLearning?: (skill: string) => void;
  onUpdateJobsFromLiveSearch?: (newJobs: JobPosting[]) => void;
  lastIngestionTime?: string | null;
  onRefreshPipeline?: () => void;
  isRefreshing?: boolean;
  onApplyToJob?: (job: JobPosting) => void;
  appliedJobIds?: Set<string>;
}

export const JobMatrixView: React.FC<JobMatrixViewProps> = ({
  jobs,
  userProfile,
  onOpenPreferences,
  onSelectJobForDetail,
  onNavigateToLearning,
  onUpdateJobsFromLiveSearch,
  lastIngestionTime,
  onRefreshPipeline,
  isRefreshing,
  onApplyToJob,
  appliedJobIds = new Set(),
}) => {
  const { toggleSaveJob, isJobSaved } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkType, setSelectedWorkType] = useState<'ALL' | WorkType>('ALL');
  const [minMatchThreshold, setMinMatchThreshold] = useState<number>(0);
  const [fresherOnly, setFresherOnly] = useState<boolean>(true);

  // Live Google Search Grounding state
  const [isSearchingGoogle, setIsSearchingGoogle] = useState(false);
  const [googleSearchNotice, setGoogleSearchNotice] = useState<string | null>(null);

  const formattedSyncTime = lastIngestionTime 
    ? new Date(lastIngestionTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  const handleSearchFresherJobsWithGoogle = async () => {
    setIsSearchingGoogle(true);
    setGoogleSearchNotice(null);
    try {
      const res = await fetch('/api/ai/fresher-jobs-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: userProfile.domain === 'BOTH' ? 'ECE & IT' : userProfile.domain,
          skills: userProfile.selectedSkills,
          location: userProfile.locationPreference || 'India / Remote'
        }),
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.jobs) && json.jobs.length > 0) {
        if (onUpdateJobsFromLiveSearch) {
          onUpdateJobsFromLiveSearch(json.jobs);
        }
        setGoogleSearchNotice(`Fetched ${json.jobs.length} fresh live job listings using Google Search data!`);
      } else {
        setGoogleSearchNotice('Completed search. Displaying current fresher requisitions.');
      }
    } catch (err: any) {
      setGoogleSearchNotice(`Search fallback: ${err.message}`);
    } finally {
      setIsSearchingGoogle(false);
    }
  };

  // Compute matches and sort
  const processedJobs = jobs.map(job => {
    const matchResult = calculateJobMatch(job, userProfile);
    return {
      ...job,
      matchResult,
    };
  });

  // Filter jobs
  const filteredJobs = processedJobs
    .filter(job => {
      const matchesQuery =
        searchQuery === '' ||
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.requiredSkills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
        job.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesWork = selectedWorkType === 'ALL' || job.workType === selectedWorkType;

      const matchesThreshold = job.matchResult.matchPercentage >= minMatchThreshold;

      const isFresherRole =
        job.experienceLevel.includes('Entry Level') ||
        job.title.toLowerCase().includes('fresher') ||
        job.title.toLowerCase().includes('junior') ||
        job.title.toLowerCase().includes('trainee') ||
        job.title.toLowerCase().includes('graduate') ||
        job.description.toLowerCase().includes('fresher') ||
        job.description.toLowerCase().includes('0-2');

      const matchesFresher = !fresherOnly || isFresherRole;

      return matchesQuery && matchesWork && matchesThreshold && matchesFresher;
    })
    .sort((a, b) => b.matchResult.matchPercentage - a.matchResult.matchPercentage);

  return (
    <div className="space-y-6 bg-[#F8F7F2] text-[#1a1a1a] p-4 sm:p-6 lg:p-8">
      {/* Live Automated Ingestion Status & Refresh Bar */}
      <div className="bg-amber-50 border-2 border-black p-3.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-600"></span>
          </span>
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-black uppercase tracking-wider">
              <Radio className="h-3.5 w-3.5 text-amber-700 animate-pulse" />
              <span>Automated 1-Hour Live Job Ingestion Active</span>
              <span className="bg-amber-200 text-amber-900 px-2 py-0.5 rounded-xs text-[10px] font-bold">
                {jobs.length} Active Job Listings
              </span>
            </div>
            <p className="text-[11px] text-slate-700 font-serif">
              Syncing Google Jobs (Semiconductor/ECE, Software/IT, AI/ML) & Corporate HR Feeds · Last Synced: <span className="font-bold text-black">{formattedSyncTime}</span>
            </p>
          </div>
        </div>

        {onRefreshPipeline && (
          <button
            onClick={onRefreshPipeline}
            disabled={isRefreshing}
            className="flex items-center gap-2 bg-black text-[#F8F7F2] hover:bg-slate-800 disabled:opacity-50 text-xs font-mono font-bold px-3.5 py-2 border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-yellow-400' : ''}`} />
            <span>{isRefreshing ? 'Syncing Live Jobs...' : 'Force Fetch Fresh Jobs'}</span>
          </button>
        )}
      </div>

      {/* Header Banner & Controls */}
      <div className="bg-black text-[#F8F7F2] p-6 border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#F8F7F2] font-mono text-xs font-bold uppercase tracking-widest">
              <Briefcase className="h-4 w-4 text-yellow-400" />
              <span>FRESHER & ENTRY-LEVEL CAREER MATRIX (0-2 YRS)</span>
            </div>
            <h1 className="mt-1 font-serif text-2xl font-black sm:text-3xl italic">
              Skill-Matched Fresher Requisitions for {userProfile.name}
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Filtered for <span className="text-yellow-300 font-bold">0-2 Years Freshers & Graduates</span> in ECE & IT domains across top product companies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSearchFresherJobsWithGoogle}
              disabled={isSearchingGoogle}
              className="bg-yellow-400 text-black border-2 border-black px-3.5 py-2 text-xs font-bold font-mono uppercase tracking-wider hover:bg-yellow-300 disabled:opacity-50 transition-all shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)] flex items-center gap-2"
            >
              <Search className={`h-4 w-4 ${isSearchingGoogle ? 'animate-spin' : ''}`} />
              <span>{isSearchingGoogle ? 'Searching Google...' : '🔍 Search Live Fresher Jobs with Google'}</span>
            </button>

            <button
              onClick={onOpenPreferences}
              className="flex items-center gap-2 bg-[#F8F7F2] text-black border border-black px-3.5 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white transition-all shadow-sm"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Skills ({userProfile.selectedSkills.length})</span>
            </button>
          </div>
        </div>

        {googleSearchNotice && (
          <div className="mt-3 p-2 bg-yellow-400/20 border border-yellow-400 text-yellow-300 font-mono text-xs text-center animate-pulse">
            {googleSearchNotice}
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="mt-6 grid gap-3 sm:grid-cols-12">
          {/* Search Box */}
          <div className="relative sm:col-span-5 lg:col-span-6">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search title, company, or skill (e.g., SystemVerilog, Embedded C, Python)..."
              className="w-full bg-white text-black border border-black pl-10 pr-4 py-2 text-xs font-mono placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>

          {/* Fresher Only Toggle */}
          <div className="sm:col-span-3 lg:col-span-2">
            <button
              onClick={() => setFresherOnly(!fresherOnly)}
              className={`w-full py-2 px-3 text-xs font-mono font-bold border transition-all ${
                fresherOnly
                  ? 'bg-yellow-400 text-black border-yellow-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              {fresherOnly ? '✓ Fresher Jobs (0-2 Yrs)' : 'All Experience Levels'}
            </button>
          </div>

          {/* Work Type Filter */}
          <div className="sm:col-span-2 lg:col-span-2">
            <select
              value={selectedWorkType}
              onChange={e => setSelectedWorkType(e.target.value as any)}
              className="w-full bg-white text-black border border-black px-3 py-2 text-xs font-mono focus:outline-none"
            >
              <option value="ALL">All Modes</option>
              <option value="Onsite">Onsite</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          {/* Match Score Threshold */}
          <div className="sm:col-span-2 lg:col-span-2">
            <select
              value={minMatchThreshold}
              onChange={e => setMinMatchThreshold(Number(e.target.value))}
              className="w-full bg-white text-black border border-black px-3 py-2 text-xs font-mono font-bold focus:outline-none"
            >
              <option value={0}>Min: All</option>
              <option value={50}>Min: 50%+</option>
              <option value={75}>Min: 75%+</option>
              <option value={90}>Min: 90%+</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="newspaper-divider pt-2">
        <div className="flex items-center justify-between border-b border-black pb-2">
          <h2 className="font-serif text-lg font-black italic text-black">
            Matched Job Feed ({filteredJobs.length} Requisitions)
          </h2>
          <span className="text-xs text-slate-600 font-mono font-bold">
            Sorted by Skill Match %
          </span>
        </div>
      </div>

      {/* Job Feed Cards */}
      <div className="space-y-4">
        {jobs.length === 0 ? (
          <div className="bg-white border-2 border-black p-8 text-center space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-yellow-400 text-black border-2 border-black">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
            <div>
              <p className="font-serif text-lg font-black text-black">
                AI Agent is scanning the web for fresh openings... Check back shortly!
              </p>
              <p className="text-xs text-slate-700 font-mono mt-1">
                Grounding live fresher requisitions across ECE (VLSI/Embedded), Software Engineering, and AI/Data Science.
              </p>
            </div>
            {onRefreshPipeline && (
              <button
                onClick={onRefreshPipeline}
                disabled={isRefreshing}
                className="inline-flex items-center gap-2 bg-black text-[#F8F7F2] border-2 border-black px-5 py-2 text-xs font-bold font-mono uppercase tracking-wider hover:bg-slate-800 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-yellow-400' : ''}`} />
                <span>{isRefreshing ? 'Scanning Live Web...' : 'Trigger Live AI Agent Scan'}</span>
              </button>
            )}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="bg-white border border-black p-8 text-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <p className="font-serif text-base font-bold text-black">No matching jobs found for your search filters.</p>
            <p className="mt-1 text-xs text-slate-600 font-mono">Try clearing search terms or lowering match threshold.</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedWorkType('ALL'); setMinMatchThreshold(0); }}
              className="mt-4 bg-black text-[#F8F7F2] px-4 py-2 text-xs font-bold uppercase tracking-wider border border-black cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredJobs.map(job => {
            const { matchPercentage, matchedSkills, missingSkills } = job.matchResult;

            // Score Badge styling
            const badgeBg =
              matchPercentage >= 80
                ? 'bg-green-100 text-green-900 border-green-800'
                : matchPercentage >= 60
                ? 'bg-yellow-100 text-yellow-900 border-yellow-800'
                : 'bg-slate-100 text-slate-900 border-slate-400';

            return (
              <article
                key={job.id}
                id={`job-card-${job.id}`}
                className="job-card bg-white border border-black p-5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  {/* Left: Job Meta & Company Info */}
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-black text-[#F8F7F2] px-2 py-0.5 text-[10px] font-bold font-mono uppercase">
                        {job.domain}
                      </span>
                      <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold uppercase text-black">
                        {job.workType}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        Posted {job.postedDate}
                      </span>
                    </div>

                    {/* Clickable Job Title with target="_blank" */}
                    <h3 className="font-serif text-xl font-black text-black hover:underline">
                      <a
                        href={job.originUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2"
                      >
                        <span>{job.title}</span>
                        <ExternalLink className="h-4 w-4 text-slate-500" />
                      </a>
                    </h3>

                    {/* Clickable Company Name with target="_blank" */}
                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
                      <a
                        href={job.originUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 font-bold text-black hover:underline"
                      >
                        <Building2 className="h-3.5 w-3.5 text-black" />
                        <span>{job.company}</span>
                      </a>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-600" />
                        <span>{job.location}</span>
                      </span>
                      <span className="flex items-center gap-1 font-bold font-mono text-green-800">
                        <DollarSign className="h-3.5 w-3.5 text-green-700" />
                        <span>{job.salaryRange}</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed font-serif line-clamp-2">
                      {job.description}
                    </p>
                  </div>

                  {/* Right: Match Score Indicator */}
                  <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-700 uppercase">
                        Match Score:
                      </span>
                      <span className={`border px-3 py-1 text-xs font-mono font-black uppercase rounded-full ${badgeBg}`}>
                        {matchPercentage}% MATCH
                      </span>
                    </div>

                    {/* Quick Match Bar */}
                    <div className="h-2 w-36 overflow-hidden bg-slate-200 border border-black">
                      <div
                        className={`h-full transition-all duration-500 ${
                          matchPercentage >= 80
                            ? 'bg-green-600'
                            : matchPercentage >= 60
                            ? 'bg-yellow-500'
                            : 'bg-slate-500'
                        }`}
                        style={{ width: `${matchPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Skills Breakdown Badges */}
                <div className="mt-4 pt-3 border-t border-black/20 grid gap-3 md:grid-cols-2">
                  {/* Matched Skills */}
                  <div>
                    <span className="text-[11px] font-bold text-green-900 flex items-center gap-1 uppercase tracking-wider mb-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-700" />
                      Matched Skills ({matchedSkills.length}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {matchedSkills.length > 0 ? (
                        matchedSkills.map(skill => (
                          <span
                            key={skill}
                            className="bg-green-50 border border-green-700 px-2 py-0.5 text-[10px] font-bold font-mono text-green-950"
                          >
                            ✓ {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] italic text-slate-500">No exact matches yet</span>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  <div>
                    <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1 uppercase tracking-wider mb-1">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                      Missing Skills ({missingSkills.length}):
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {missingSkills.length > 0 ? (
                        missingSkills.map(skill => (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => onNavigateToLearning && onNavigateToLearning(skill)}
                            className="bg-yellow-100 hover:bg-yellow-200 border border-yellow-800 px-2 py-0.5 text-[10px] font-bold font-mono text-yellow-950 transition-all flex items-center gap-1"
                            title="Click to view trusted sources & fresher roadmap for this skill"
                          >
                            <span>+ {skill}</span>
                            <span className="text-[8px] uppercase bg-black text-white px-1 rounded">Learn</span>
                          </button>
                        ))
                      ) : (
                        <span className="text-[11px] font-bold text-green-800">All required skills matched!</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* CTA Action Buttons */}
                <div className="mt-4 pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-600 font-mono">
                    Level: <span className="font-bold text-black">{job.experienceLevel}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleSaveJob(job)}
                      title="Save Job listing to Cloud Firestore"
                      className={`flex items-center gap-1 border border-black px-2.5 py-1 text-xs font-bold transition-all ${
                        isJobSaved(job.id)
                          ? 'bg-amber-300 text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                          : 'bg-white text-black hover:bg-[#f1f0ea]'
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${isJobSaved(job.id) ? 'fill-black' : ''}`} />
                      <span>{isJobSaved(job.id) ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      onClick={() => onSelectJobForDetail(job)}
                      className="bg-[#e2e2d9] border border-black px-3 py-1 text-xs font-bold text-black hover:bg-[#d8d8cb]"
                    >
                      View Details
                    </button>

                    {/* Direct 1-Click Application CTA Button */}
                    <button
                      onClick={() => onApplyToJob ? onApplyToJob(job) : onSelectJobForDetail(job)}
                      className={`inline-flex items-center gap-1.5 border border-black px-3.5 py-1 text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer ${
                        appliedJobIds.has(job.id)
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-black text-[#F8F7F2] hover:bg-[#333]'
                      }`}
                    >
                      {appliedJobIds.has(job.id) ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Applied ✓</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          <span>Apply Directly</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

