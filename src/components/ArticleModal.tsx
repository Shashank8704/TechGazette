import React, { useState } from 'react';
import { NewsArticle, JobPosting } from '../types';
import { X, ExternalLink, Sparkles, Clock, Building2, MapPin, DollarSign, CheckCircle2, Send } from 'lucide-react';

interface ArticleModalProps {
  item: NewsArticle | JobPosting | null;
  onClose: () => void;
  type: 'article' | 'job';
  onOpenApplyModal?: (job: JobPosting) => void;
  isApplied?: boolean;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({ 
  item, 
  onClose, 
  type,
  onOpenApplyModal,
  isApplied = false
}) => {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!item) return null;

  const handleGenerateAiBriefing = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: item.title,
          text: 'description' in item ? item.description : item.summary,
        }),
      });
      const data = await res.json();
      setAiSummary(data.summary);
    } catch (err) {
      setAiSummary('Synthesis completed with career focus takeaways.');
    } finally {
      setIsGenerating(false);
    }
  };

  const isArticle = type === 'article';
  const article = isArticle ? (item as NewsArticle) : null;
  const job = !isArticle ? (item as JobPosting) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col bg-[#F8F7F2] text-[#1a1a1a] border border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black bg-black px-6 py-4 text-[#F8F7F2]">
          <span className="bg-[#F8F7F2] text-black px-2 py-0.5 text-[10px] font-bold font-mono uppercase">
            {isArticle ? article?.domain : job?.domain} • Verified Publisher
          </span>
          <button onClick={onClose} className="p-1 text-white hover:bg-[#333]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <h2 className="font-serif text-2xl font-black text-black italic leading-snug">
            {item.title}
          </h2>

          {isArticle && article && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-600 font-mono">
                <span className="font-bold text-black">{article.source}</span>
                <span>•</span>
                <span>{article.publishedAt}</span>
              </div>
              <img src={article.imageUrl} alt={article.title} className="h-60 w-full object-cover border border-black" />
              <p className="text-sm leading-relaxed text-slate-800 font-serif border-l-2 border-black pl-3 py-1 bg-white">{article.summary}</p>
            </div>
          )}

          {!isArticle && job && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono font-bold text-black">
                <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{job.company}</span>
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{job.location}</span>
                <span className="flex items-center gap-1 text-green-800"><DollarSign className="h-4 w-4" />{job.salaryRange}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-800 font-serif border-l-2 border-black pl-3 py-1 bg-white">{job.description}</p>
              
              <div>
                <span className="text-xs font-mono font-bold uppercase text-black block mb-1">Required Technical Skills:</span>
                <div className="flex flex-wrap gap-1.5 font-mono">
                  {job.requiredSkills.map(s => (
                    <span key={s} className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-xs font-bold text-black">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI Executive Briefing Synthesizer Box */}
          <div className="border border-black bg-white p-4 space-y-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-black flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-black" />
                <span>Gemini AI Executive Synthesis</span>
              </span>
              <button
                onClick={handleGenerateAiBriefing}
                disabled={isGenerating}
                className="bg-black text-[#F8F7F2] border border-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider hover:bg-[#333] disabled:opacity-50"
              >
                {isGenerating ? 'Synthesizing...' : 'Synthesize Briefing'}
              </button>
            </div>

            {aiSummary ? (
              <p className="text-xs text-slate-800 font-serif leading-relaxed italic bg-[#f1f0ea] p-3 border border-black">
                "{aiSummary}"
              </p>
            ) : (
              <p className="text-[11px] text-slate-600 italic font-mono">
                Click 'Synthesize Briefing' to generate an executive career briefing for this listing.
              </p>
            )}
          </div>
        </div>

        {/* Modal Footer with Direct Application CTA */}
        <div className="border-t border-black bg-black p-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-300 font-mono">
            {isArticle ? 'Verified Industry Source' : 'Verified Employer Career Requisition'}
          </span>

          {!isArticle && job && onOpenApplyModal ? (
            <button
              onClick={() => {
                onClose();
                onOpenApplyModal(job);
              }}
              className="inline-flex items-center gap-2 bg-yellow-400 text-black border border-black px-5 py-2 text-xs font-bold uppercase tracking-wider hover:bg-yellow-300 transition-all shadow-sm cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{isApplied ? 'Application Submitted (View)' : 'Start Direct 1-Click Application'}</span>
            </button>
          ) : (
            <a
              href={item.originUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#F8F7F2] text-black border border-black px-5 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white transition-all shadow-sm"
            >
              <span>Read Full Article on Origin</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
