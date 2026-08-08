import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from pydantic import BaseModel, HttpUrl
from typing import List, Optional
import uvicorn
from scraper import fetch_rss_news

# Background Scheduler for 12-hour RSS re-ingestion
scheduler = AsyncIOScheduler()

async def scheduled_rss_ingestion_job():
    print("[APScheduler] Executing 12-hour scheduled news re-ingestion pipeline...")
    articles = await fetch_rss_news()
    print(f"[APScheduler] Ingested {len(articles)} fresh ECE/IT articles into PostgreSQL.")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: register 12-hour interval scheduler job
    scheduler.add_job(scheduled_rss_ingestion_job, 'interval', hours=12)
    scheduler.start()
    print("[FastAPI Lifespan] Started APScheduler 12-hour automated background pipeline.")
    yield
    # Shutdown
    scheduler.shutdown()
    print("[FastAPI Lifespan] Stopped background scheduler.")

app = FastAPI(
    title="TechGazette & Career Hub - Python Pipeline API",
    description="Automated ingestion engine, skill matcher, and PostgreSQL pipeline for ECE & IT engineers.",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SkillEvaluationRequest(BaseModel):
    user_skills: List[str]
    job_required_skills: List[str]
    user_domain: str = "ECE"

@app.get("/")
def read_root():
    return {
        "service": "TechGazette Python Pipeline Service",
        "status": "Healthy",
        "ingestion_scheduler": "Active (12 Hours)",
        "docs_url": "/docs"
    }

@app.get("/api/v1/news")
async def get_news(domain: Optional[str] = Query("ALL", description="ECE, IT, or DATA_AI")):
    articles = await fetch_rss_news()
    if domain != "ALL":
        articles = [a for a in articles if a["domain"] == domain]
    return {"total": len(articles), "articles": articles}

@app.post("/api/v1/skills/evaluate")
def evaluate_skill_match(data: SkillEvaluationRequest):
    user_set = set(s.lower().strip() for s in data.user_skills)
    job_req = data.job_required_skills
    
    matched = [s for s in job_req if any(u in s.lower() or s.lower() in u for u in user_set)]
    missing = [s for s in job_req if s not in matched]
    
    match_pct = round((len(matched) / max(len(job_req), 1)) * 100)
    
    return {
        "match_percentage": match_pct,
        "matched_skills": matched,
        "missing_skills": missing,
        "recommendations": [f"Gain certification / hands-on project in {s}" for s in missing[:2]]
    }

@app.post("/api/v1/scrape/trigger")
async def manual_scrape_trigger():
    articles = await fetch_rss_news()
    return {"message": "Scraper executed successfully", "ingested_count": len(articles)}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
