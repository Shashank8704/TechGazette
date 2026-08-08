import feedparser
import httpx
from bs4 import BeautifulSoup
import logging
from typing import List, Dict, Any

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("scraper_pipeline")

ECE_KEYWORDS = ["verilog", "systemverilog", "vhdl", "rtos", "embedded", "vlsi", "semiconductor", "risc-v", "pcb", "gaafet", "microcontroller", "fpga", "asic", "dsp", "ieee"]
IT_KEYWORDS = ["python", "react", "fastapi", "docker", "kubernetes", "aws", "postgresql", "node", "typescript", "microservices", "webassembly"]
DATA_AI_KEYWORDS = ["pytorch", "tensorflow", "cuda", "tinyml", "neural network", "llm", "deep learning", "opencv", "ai agent"]

RSS_FEEDS = [
    {"name": "IEEE Spectrum", "url": "https://spectrum.ieee.org/rss/index.xml", "default_domain": "ECE"},
    {"name": "EE Times", "url": "https://www.eetimes.com/feed/", "default_domain": "ECE"},
    {"name": "TechCrunch", "url": "https://techcrunch.com/feed/", "default_domain": "IT"},
    {"name": "Hacker News Top", "url": "https://news.ycombinator.com/rss", "default_domain": "IT"}
]

def classify_content(text: string) -> str:
    text_lower = text.lower()
    if any(k in text_lower for k in DATA_AI_KEYWORDS):
        return "DATA_AI"
    if any(k in text_lower for k in ECE_KEYWORDS):
        return "ECE"
    return "IT"

async def fetch_rss_news() -> List[Dict[str, Any]]:
    articles = []
    async with httpx.AsyncClient(timeout=10.0, headers={"User-Agent": "TechGazette-PythonScraper/2.0"}) as client:
        for feed_info in RSS_FEEDS:
            try:
                response = await client.get(feed_info["url"])
                parsed = feedparser.parse(response.text)
                
                for entry in parsed.entries[:5]:
                    title = getattr(entry, "title", "Untitled Article")
                    link = getattr(entry, "link", "")
                    summary = getattr(entry, "summary", "")
                    
                    # Clean HTML tags using BeautifulSoup
                    soup = BeautifulSoup(summary, "html.parser")
                    clean_text = soup.get_text()
                    
                    domain = classify_content(f"{title} {clean_text}")
                    
                    articles.append({
                        "title": title,
                        "origin_url": link,
                        "summary": clean_text[:280] + "..." if len(clean_text) > 280 else clean_text,
                        "domain": domain,
                        "source_name": feed_info["name"],
                        "published_at": getattr(entry, "published", None)
                    })
            except Exception as e:
                logger.error(f"Error scraping {feed_info['name']}: {e}")
    
    logger.info(f"Scraped {len(articles)} total articles across feeds.")
    return articles
