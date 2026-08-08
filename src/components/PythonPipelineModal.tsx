import React, { useState, useEffect } from 'react';
import { Code2, Terminal, Database, Server, Copy, Check, Play, RefreshCw, Layers, CheckCircle2 } from 'lucide-react';

export const PythonPipelineModal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'main' | 'scraper' | 'schema' | 'docker' | 'readme'>('main');
  const [copiedTab, setCopiedTab] = useState<string | null>(null);
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [isLoadingApi, setIsLoadingApi] = useState(false);

  // Fetch live backend info on mount
  useEffect(() => {
    fetch('/api/python-pipeline-info')
      .then(res => res.json())
      .then(data => setApiResponse(data))
      .catch(() => {});
  }, []);

  const handleRunTrigger = async () => {
    setIsLoadingApi(true);
    try {
      const res = await fetch('/api/pipeline/refresh', { method: 'POST' });
      const data = await res.json();
      setApiResponse(data);
    } catch (err) {
      setApiResponse({ error: 'Failed to communicate with ingestion engine' });
    } finally {
      setIsLoadingApi(false);
    }
  };

  const copyToClipboard = (text: string, tabName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(tabName);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  const codeSnippetMain = `import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Query
from apscheduler.schedulers.asyncio import AsyncIOScheduler
import uvicorn
from scraper import fetch_rss_news

# Background Scheduler for 1-hour RSS re-ingestion
scheduler = AsyncIOScheduler()

async def scheduled_rss_ingestion_job():
    print("[APScheduler] Executing 1-hour scheduled news re-ingestion pipeline...")
    articles = await fetch_rss_news()
    print(f"[APScheduler] Ingested {len(articles)} fresh ECE/IT articles into PostgreSQL.")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: register 1-hour interval scheduler job
    scheduler.add_job(scheduled_rss_ingestion_job, 'interval', hours=1)
    scheduler.start()
    print("[FastAPI Lifespan] Started APScheduler 1-hour automated background pipeline.")
    yield
    scheduler.shutdown()

app = FastAPI(title="TechGazette Python Pipeline API", lifespan=lifespan)
`;

  const codeSnippetScraper = `import feedparser
import httpx
from bs4 import BeautifulSoup
from typing import List, Dict, Any

ECE_KEYWORDS = ["verilog", "systemverilog", "vhdl", "rtos", "embedded", "vlsi", "semiconductor", "risc-v", "pcb", "fpga", "asic", "dsp"]
IT_KEYWORDS = ["python", "react", "fastapi", "docker", "kubernetes", "aws", "postgresql", "node", "typescript"]

async def fetch_rss_news() -> List[Dict[str, Any]]:
    articles = []
    async with httpx.AsyncClient(timeout=10.0) as client:
        # Scrapes IEEE Spectrum, EE Times, TechCrunch, HackerNews
        ...
`;

  const codeSnippetSchema = `-- PostgreSQL Normalized Schema & Full-Text tsvector Search
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE news_feeds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    domain VARCHAR(50) NOT NULL,
    origin_url TEXT UNIQUE NOT NULL,
    tsv tsvector GENERATED ALWAYS AS (
        to_tsvector('english', coalesce(title, '') || ' ' || coalesce(summary, ''))
    ) STORED
);

CREATE INDEX idx_news_tsv ON news_feeds USING GIN(tsv);

-- Dynamic Set-Intersection Skill Matching Query
CREATE OR REPLACE FUNCTION calculate_user_job_match(p_user_id UUID)
RETURNS TABLE (job_id UUID, match_percentage INT, matched_skills TEXT[], missing_skills TEXT[]) AS $$
...
`;

  const codeSnippetDocker = `version: '3.8'
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: techgazette_db
      POSTGRES_USER: gazette_admin
      POSTGRES_PASSWORD: supersecretpassword123
    ports:
      - "5432:5432"

  api:
    build: .
    ports:
      - "8000:8000"
    depends_on:
      - db
`;

  const getActiveCode = () => {
    switch (activeTab) {
      case 'main': return codeSnippetMain;
      case 'scraper': return codeSnippetScraper;
      case 'schema': return codeSnippetSchema;
      case 'docker': return codeSnippetDocker;
      default: return codeSnippetMain;
    }
  };

  return (
    <div className="space-y-6 bg-[#F8F7F2] text-[#1a1a1a] p-4 sm:p-6 lg:p-8">
      {/* Header Banner */}
      <div className="bg-black text-[#F8F7F2] p-6 border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#F8F7F2]">
              <Server className="h-4 w-4" />
              <span>PYTHON + FASTAPI + POSTGRESQL BACKEND ARCHITECTURE</span>
            </div>
            <h1 className="mt-1 font-serif text-2xl font-black sm:text-3xl italic">
              Data Pipeline & Scraper Engine
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Complete automated ingestion engine using <code className="text-white font-mono font-bold">feedparser</code>, <code className="text-white font-mono font-bold">BeautifulSoup4</code>, <code className="text-white font-mono font-bold">APScheduler</code> (1-hr automated lifespan events), and PostgreSQL <code className="text-white font-mono font-bold">tsvector</code> full-text indexes.
            </p>
          </div>

          <button
            onClick={handleRunTrigger}
            disabled={isLoadingApi}
            className="flex items-center gap-2 bg-[#F8F7F2] text-black border border-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoadingApi ? 'animate-spin' : ''}`} />
            <span>{isLoadingApi ? 'Re-Ingesting Feeds...' : 'Test Ingestion Endpoint'}</span>
          </button>
        </div>
      </div>

      {/* Live Pipeline Status Box */}
      <div className="border border-black bg-white p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-2">
        <div className="flex items-center justify-between border-b border-black/20 pb-2">
          <span className="text-xs font-bold font-mono text-black uppercase flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-green-700" />
            <span>Live Server Ingestion State:</span>
          </span>
          <span className="bg-green-100 border border-green-800 px-2 py-0.5 text-[10px] font-mono font-bold text-green-950">
            Node / Express & Python Bridge Active
          </span>
        </div>
        <pre className="bg-[#f1f0ea] border border-black p-3 font-mono text-[11px] text-black overflow-x-auto">
          {JSON.stringify(apiResponse, null, 2)}
        </pre>
      </div>

      {/* Code Inspector Tabs */}
      <div className="border border-black bg-black text-[#F8F7F2] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        {/* Tab Headers */}
        <div className="flex flex-wrap items-center justify-between border-b border-black/40 bg-black px-4 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('main')}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase transition-all ${
                activeTab === 'main' ? 'bg-[#F8F7F2] text-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              main.py (FastAPI)
            </button>
            <button
              onClick={() => setActiveTab('scraper')}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase transition-all ${
                activeTab === 'scraper' ? 'bg-[#F8F7F2] text-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              scraper.py (Feedparser)
            </button>
            <button
              onClick={() => setActiveTab('schema')}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase transition-all ${
                activeTab === 'schema' ? 'bg-[#F8F7F2] text-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              schema.sql (PostgreSQL)
            </button>
            <button
              onClick={() => setActiveTab('docker')}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase transition-all ${
                activeTab === 'docker' ? 'bg-[#F8F7F2] text-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              docker-compose.yml
            </button>
          </div>

          <button
            onClick={() => copyToClipboard(getActiveCode(), activeTab)}
            className="flex items-center gap-1.5 bg-[#e2e2d9] text-black border border-black px-3 py-1 text-xs font-mono font-bold hover:bg-white"
          >
            {copiedTab === activeTab ? <Check className="h-3.5 w-3.5 text-green-700" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedTab === activeTab ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Code Content */}
        <div className="p-4 overflow-x-auto font-mono text-xs text-[#F8F7F2] bg-slate-950">
          <pre>{getActiveCode()}</pre>
        </div>
      </div>
    </div>
  );
};
