import React, { useState } from 'react';
import { JobPosting, UserProfile } from '../types';
import { X, CheckCircle, ExternalLink, Send, Building2, MapPin, DollarSign, Award, FileText, Sparkles, User, Mail, Link as LinkIcon, Phone } from 'lucide-react';

interface ApplyJobModalProps {
  job: JobPosting | null;
  userProfile: UserProfile;
  onClose: () => void;
  onApplicationSubmitted: (jobId: string, applicationData: any) => void;
  isAlreadyApplied?: boolean;
}

export const ApplyJobModal: React.FC<ApplyJobModalProps> = ({
  job,
  userProfile,
  onClose,
  onApplicationSubmitted,
  isAlreadyApplied = false,
}) => {
  if (!job) return null;

  const [fullName, setFullName] = useState(userProfile.name || 'Fresher Candidate');
  const [email, setEmail] = useState('candidate@techgazette.org');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [degree, setDegree] = useState(
    job.domain === 'ECE' ? 'B.Tech in Electronics & Communication (ECE)' : 'B.Tech in Computer Science / IT'
  );
  const [passingYear, setPassingYear] = useState('2026 Batch Fresher');
  const [portfolioUrl, setPortfolioUrl] = useState('https://github.com/candidate-portfolio');
  const [coverNote, setCoverNote] = useState(
    `I am enthusiastic about applying for the ${job.title} position at ${job.company}. My technical background includes ${userProfile.selectedSkills.slice(0, 4).join(', ')}, and I am eager to contribute to high-impact projects in ${job.location}.`
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(isAlreadyApplied ? 'TG-2026-EXISTS' : null);

  const directJobApplySearchUrl = `https://www.google.com/search?q=${encodeURIComponent(
    `${job.company} ${job.title} job application apply`
  )}`;

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const refCode = `TG-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      setSubmittedRef(refCode);
      setIsSubmitting(false);

      onApplicationSubmitted(job.id, {
        refCode,
        jobTitle: job.title,
        company: job.company,
        appliedAt: new Date().toISOString(),
        candidateName: fullName,
        email,
      });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="relative flex my-auto max-h-[92vh] w-full max-w-2xl flex-col bg-[#F8F7F2] text-[#1a1a1a] border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b-2 border-black bg-black px-5 py-3.5 text-[#F8F7F2]">
          <div className="flex items-center gap-2">
            <span className="bg-yellow-400 text-black px-2 py-0.5 text-[10px] font-bold font-mono uppercase tracking-wider">
              1-Click Direct Application
            </span>
            <span className="text-xs text-slate-300 font-mono hidden sm:inline">
              Ref: {job.domain} Gateway
            </span>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          
          {/* Job Overview Box */}
          <div className="bg-white border-2 border-black p-4 space-y-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <span className="text-xs font-mono font-bold uppercase text-slate-600">
                Target Requisition:
              </span>
              <span className="bg-emerald-100 text-emerald-900 border border-emerald-700 px-2 py-0.5 text-[10px] font-mono font-bold uppercase">
                ⚡ Active Hiring
              </span>
            </div>

            <h2 className="font-serif text-xl font-black text-black leading-snug">
              {job.title}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono font-bold text-slate-800 pt-1">
              <span className="flex items-center gap-1.5 font-bold text-black">
                <Building2 className="h-4 w-4 text-black" />
                {job.company}
              </span>
              <span className="flex items-center gap-1 text-slate-600">
                <MapPin className="h-3.5 w-3.5" />
                {job.location}
              </span>
              <span className="flex items-center gap-1 text-green-800">
                <DollarSign className="h-3.5 w-3.5 text-green-700" />
                {job.salaryRange}
              </span>
            </div>
          </div>

          {/* SUCCESS SCREEN if already submitted */}
          {submittedRef ? (
            <div className="bg-emerald-50 border-2 border-emerald-800 p-6 text-center space-y-4 shadow-[4px_4px_0px_0px_rgba(16,185,129,0.3)]">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
                <CheckCircle className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-black text-emerald-950">
                  Application Submitted Directly!
                </h3>
                <p className="text-xs font-mono text-emerald-800 mt-1">
                  Confirmation Tracking Reference: <span className="font-bold text-black bg-emerald-200 px-2 py-0.5 rounded">{submittedRef}</span>
                </p>
              </div>

              <div className="bg-white border border-emerald-700 p-3 text-left text-xs font-mono space-y-1 text-slate-800">
                <p><strong>Candidate:</strong> {fullName}</p>
                <p><strong>Target Role:</strong> {job.title} @ {job.company}</p>
                <p><strong>Status:</strong> Under Recruiter Review · Recruiter Notification Sent</p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto bg-black text-[#F8F7F2] border border-black px-5 py-2 text-xs font-bold font-mono uppercase tracking-wider hover:bg-slate-800"
                >
                  Return to Jobs Feed
                </button>

                <a
                  href={directJobApplySearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto bg-yellow-400 text-black border border-black px-5 py-2 text-xs font-bold font-mono uppercase tracking-wider hover:bg-yellow-300 inline-flex items-center justify-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                >
                  <span>Verify Official Company Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            /* APPLICATION FORM */
            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div className="bg-white border border-black p-4 space-y-3.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                  <User className="h-4 w-4 text-black" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-black">
                    Candidate Profile & Contact Details
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full bg-[#F8F7F2] border border-black px-3 py-1.5 text-xs font-mono text-black focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full bg-[#F8F7F2] border border-black px-3 py-1.5 text-xs font-mono text-black focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full bg-[#F8F7F2] border border-black px-3 py-1.5 text-xs font-mono text-black focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Degree / Branch */}
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-700 mb-1">
                      Qualification / Major *
                    </label>
                    <input
                      type="text"
                      required
                      value={degree}
                      onChange={e => setDegree(e.target.value)}
                      className="w-full bg-[#F8F7F2] border border-black px-3 py-1.5 text-xs font-mono text-black focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Portfolio / Resume URL */}
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-700 mb-1">
                    Resume / GitHub / LinkedIn URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={portfolioUrl}
                    onChange={e => setPortfolioUrl(e.target.value)}
                    className="w-full bg-[#F8F7F2] border border-black px-3 py-1.5 text-xs font-mono text-black focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Cover Note / Pitch */}
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-700 mb-1">
                    Direct Candidate Pitch to Recruiter
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={e => setCoverNote(e.target.value)}
                    className="w-full bg-[#F8F7F2] border border-black p-2.5 text-xs font-mono text-black focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <a
                  href={directJobApplySearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto bg-[#e2e2d9] border border-black text-black px-4 py-2.5 text-xs font-mono font-bold uppercase hover:bg-[#d8d8cb] transition-all flex items-center justify-center gap-1.5"
                  title="Opens direct company application search landing page"
                >
                  <span>Open Official Career Link</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto bg-black text-[#F8F7F2] border-2 border-black px-6 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:bg-slate-800 transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className={`h-4 w-4 ${isSubmitting ? 'animate-bounce' : ''}`} />
                  <span>{isSubmitting ? 'Submitting Application...' : 'Submit Direct 1-Click Application'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
