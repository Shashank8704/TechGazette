import React, { useState } from 'react';
import { NewsArticle } from '../types';
import { ExternalLink, Sparkles, Clock, BookOpen, RefreshCw, Radio } from 'lucide-react';

interface NewspaperViewProps {
  articles: NewsArticle[];
  onSelectArticleForSummary: (article: NewsArticle) => void;
  onRefreshPipeline: () => void;
  isRefreshing: boolean;
  lastIngestionTime?: string | null;
}

export const NewspaperView: React.FC<NewspaperViewProps> = ({
  articles,
  onSelectArticleForSummary,
  onRefreshPipeline,
  isRefreshing,
  lastIngestionTime,
}) => {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const leadStory = articles.find(a => a.isLeadStory) || articles[0];
  const secondaryArticles = articles.filter(a => a.id !== leadStory?.id);

  const filteredSecondary = selectedTag
    ? secondaryArticles.filter(a => a.tags.includes(selectedTag) || a.domain === selectedTag)
    : secondaryArticles;

  const formattedSyncTime = lastIngestionTime 
    ? new Date(lastIngestionTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  return (
    <div className="space-y-6 bg-[#F8F7F2] text-[#1a1a1a] p-4 sm:p-6 lg:p-8">
      {/* Live Automated Ingestion Status & Refresh Bar */}
      <div className="bg-emerald-50 border-2 border-black p-3.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-600"></span>
          </span>
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-black uppercase tracking-wider">
              <Radio className="h-3.5 w-3.5 text-emerald-700 animate-pulse" />
              <span>Automated 1-Hour Live Feed Active</span>
              <span className="bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-xs text-[10px] font-bold">
                {articles.length} Live Items
              </span>
            </div>
            <p className="text-[11px] text-slate-700 font-serif">
              Syncing Google News (ECE/VLSI/IT/AI), Hacker News, TechCrunch & Ars Technica · Last Synced: <span className="font-bold text-black">{formattedSyncTime}</span>
            </p>
          </div>
        </div>

        <button
          onClick={onRefreshPipeline}
          disabled={isRefreshing}
          className="flex items-center gap-2 bg-black text-[#F8F7F2] hover:bg-slate-800 disabled:opacity-50 text-xs font-mono font-bold px-3.5 py-2 border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-yellow-400' : ''}`} />
          <span>{isRefreshing ? 'Fetching Fresh RSS...' : 'Force Fetch Fresh Feed'}</span>
        </button>
      </div>

      {/* Front Page Lead Banner / Headline Edition */}
      <div className="border-b border-black pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-black text-[#F8F7F2] px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest">
              LEAD EDITORIAL DISPATCH
            </span>
            <span className="text-xs font-serif font-semibold text-slate-700">
              Verified Source Ingestion: {leadStory ? leadStory.source : 'Live Wire'}
            </span>
          </div>
          {selectedTag && (
            <button
              onClick={() => setSelectedTag(null)}
              className="text-xs text-red-700 font-bold underline hover:text-black"
            >
              Clear tag filter: #{selectedTag}
            </button>
          )}
        </div>
      </div>

      {/* Main Editorial Articles Section */}
      {articles.length === 0 ? (
        <div className="bg-white border-2 border-black p-8 text-center space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400 text-black border-2 border-black">
            <RefreshCw className="h-6 w-6 animate-spin" />
          </div>
          <div>
            <p className="font-serif text-lg font-black text-black">
              AI Ingestion Pipeline is syncing live dispatches from IEEE, Hacker News, TechCrunch & Google News...
            </p>
            <p className="text-xs text-slate-700 font-mono mt-1">
              Parsing semiconductor, VLSI, software engineering, and AI breaking dispatches. Check back shortly!
            </p>
          </div>
          <button
            onClick={onRefreshPipeline}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 bg-black text-[#F8F7F2] border-2 border-black px-5 py-2 text-xs font-bold font-mono uppercase tracking-wider hover:bg-slate-800 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-yellow-400' : ''}`} />
            <span>{isRefreshing ? 'Syncing Live Wire...' : 'Force Trigger Live RSS Fetch'}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Main Front Page Lead Hero Story */}
          {leadStory && (
        <article
          id={`lead-article-${leadStory.id}`}
          className="group relative bg-white border border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-[#f1f0ea] transition-all"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            {/* Clickable Image Preview with target="_blank" */}
            <div className="relative overflow-hidden border border-black lg:col-span-6 bg-slate-200">
              <a
                href={leadStory.originUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden group"
                title="Click to read full article on verified external source"
              >
                <img
                  src={leadStory.imageUrl}
                  alt={leadStory.title}
                  className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-80 lg:h-96 filter contrast-110 grayscale-[30%]"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold uppercase text-black">
                    {leadStory.domain === 'ECE' ? 'ECE Core' : leadStory.domain === 'DATA_AI' ? 'Data & AI' : 'IT Software'}
                  </span>
                  <span className="bg-black text-[#F8F7F2] px-2 py-0.5 text-[10px] font-mono font-bold uppercase">
                    {leadStory.source}
                  </span>
                </div>
              </a>
            </div>

            {/* Editorial Content */}
            <div className="flex flex-col justify-between space-y-4 lg:col-span-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-slate-600 font-serif">
                  <span className="flex items-center gap-1 font-semibold text-slate-800">
                    <Clock className="h-3.5 w-3.5" />
                    {leadStory.publishedAt}
                  </span>
                  <span>•</span>
                  <span>{leadStory.readTime}</span>
                  {leadStory.author && (
                    <>
                      <span>•</span>
                      <span className="italic font-bold text-slate-900">{leadStory.author}</span>
                    </>
                  )}
                </div>

                {/* Clickable Title with target="_blank" */}
                <h1 className="font-serif text-2xl font-black leading-tight text-[#1a1a1a] group-hover:underline sm:text-3xl lg:text-4xl">
                  <a
                    href={leadStory.originUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {leadStory.title}
                  </a>
                </h1>

                {/* Drop Cap Lead Paragraph */}
                <p className="text-slate-800 text-sm leading-relaxed sm:text-base font-serif">
                  <span className="float-left mr-2 font-serif text-4xl font-black leading-none text-black">
                    {leadStory.summary.charAt(0)}
                  </span>
                  {leadStory.summary.slice(1)}
                </p>

                {leadStory.contentSnippet && (
                  <div className="border-l-4 border-black bg-[#f1f0ea] p-3 text-xs italic text-slate-800 font-serif">
                    "{leadStory.contentSnippet}"
                  </div>
                )}
              </div>

              {/* Action Buttons & Tags */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {leadStory.tags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(tag)}
                      className="bg-[#e2e2d9] border border-black px-2 py-0.5 text-[10px] font-bold uppercase text-black hover:bg-[#d8d8cb]"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-black/20">
                  {/* Primary CTA Button to Origin */}
                  <a
                    href={leadStory.originUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-black text-[#F8F7F2] px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-[#333] transition-all"
                  >
                    <span>Read Full Story ({leadStory.source})</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  {/* AI Executive Briefing Synthesizer Trigger */}
                  <button
                    onClick={() => onSelectArticleForSummary(leadStory)}
                    className="inline-flex items-center gap-1.5 bg-[#e2e2d9] border border-black px-3.5 py-2 text-xs font-bold text-black hover:bg-[#f1f0ea] transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-black" />
                    <span>Generate AI Briefing</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Newspaper Section Divider */}
      <div className="newspaper-divider pt-2">
        <div className="flex items-center justify-between border-b border-black pb-2">
          <h2 className="font-serif text-xl font-black italic tracking-tight text-black flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-black" />
            <span>Regional Dispatches & Technical Wire</span>
          </h2>
          <span className="text-xs text-slate-600 font-mono font-bold">
            Showing {filteredSecondary.length} verified news dispatches
          </span>
        </div>
      </div>

      {/* Multi-Column Secondary Gazette Articles Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredSecondary.map(article => (
          <article
            key={article.id}
            id={`article-card-${article.id}`}
            className="job-card flex flex-col justify-between bg-white border border-black p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
          >
            <div className="space-y-3">
              {/* Clickable Article Image with target="_blank" */}
              <a
                href={article.originUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block relative h-40 overflow-hidden border border-black bg-slate-200"
                title="Click to view article on origin publication"
              >
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 filter contrast-110 grayscale-[20%]"
                />
                <div className="absolute top-2 left-2">
                  <span className="bg-black text-[#F8F7F2] px-2 py-0.5 text-[9px] font-bold font-mono uppercase">
                    {article.domain}
                  </span>
                </div>
              </a>

              <div className="flex items-center justify-between text-[11px] text-slate-600 font-serif">
                <span className="font-bold text-black">{article.source}</span>
                <span>{article.publishedAt}</span>
              </div>

              {/* Clickable Title with target="_blank" */}
              <h3 className="font-serif text-lg font-black leading-snug text-black group-hover:underline">
                <a
                  href={article.originUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {article.title}
                </a>
              </h3>

              <p className="line-clamp-3 text-xs leading-relaxed text-slate-700 font-serif">
                {article.summary}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-black/20 flex items-center justify-between gap-2">
              {/* CTA Button to External Link */}
              <a
                href={article.originUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-black border-b border-black hover:bg-[#f1f0ea] px-1 py-0.5"
              >
                <span>Read Story</span>
                <ExternalLink className="h-3 w-3" />
              </a>

              {/* Executive AI Briefing Button */}
              <button
                onClick={() => onSelectArticleForSummary(article)}
                className="inline-flex items-center gap-1 bg-[#e2e2d9] border border-black px-2.5 py-1 text-[10px] font-bold uppercase text-black hover:bg-[#f1f0ea]"
              >
                <Sparkles className="h-3 w-3 text-black" />
                <span>AI Brief</span>
              </button>
            </div>
          </article>
        ))}
      </div>
        </>
      )}
    </div>
  );
};

