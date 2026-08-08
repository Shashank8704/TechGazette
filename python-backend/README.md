# TechGazette & Career Hub - Python Backend & Pipeline Setup

This directory contains the Python + FastAPI + BeautifulSoup + feedparser + PostgreSQL backend service.

## Architecture
- **FastAPI**: Modern async web service exposing `/api/v1/news`, `/api/v1/jobs`, and `/api/v1/skills/evaluate`.
- **Feedparser + BeautifulSoup4**: Scrapes and cleans RSS articles from IEEE Spectrum, EE Times, TechCrunch, HackerNews.
- **APScheduler**: Registered in FastAPI lifespan event to auto-reingest feeds every 12 hours.
- **PostgreSQL**: Stores normalized profiles, jobs, feeds with `tsvector` GIN indexes and dynamic set-intersection match scoring.

## Quick Start with Docker
```bash
docker-compose up --build -d
```
FastAPI Swagger docs will be live at: `http://localhost:8000/docs`

## Quick Start Local Setup
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
