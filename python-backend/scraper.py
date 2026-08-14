import os
import json
from google import genai
from google.genai import types

def run_job_scouting_agent():
    print("[Python Agent] Executing Fresher Job Scouting AI Agent with Gemini + Google Search Grounding...")
    
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    
    prompt = """You are an autonomous Fresher Job Scouting AI Agent for TechGazette.
Your objective is to find real, active, entry-level job opportunities across India and return structured data.

Search Google for recent job postings (posted in the past 24-48 hours) using these target search queries:
1. "VLSI fresher job openings India 2025 2026"
2. "Embedded systems engineer fresher hiring India"
3. "Graduate engineer trainee hardware electronics"
4. "Junior software engineer 0-1 years experience hiring India"
5. "Fresher software developer off-campus drive"

Strictly Discard:
- Any role requiring 2+ years of mandatory experience.
- Unverified third-party spam or generic course advertisements.
- Placeholder or fabricated data. Every entry must be a real company and role found via search.

Return ONLY a valid JSON array matching this exact output schema:
[
  {
    "id": "slug-or-uuid",
    "title": "Exact Role Title",
    "company": "Company Name",
    "location": "City, Country or Remote",
    "category": "VLSI / Embedded" or "IT / Software",
    "experience": "0-1 Years",
    "skills": ["Skill1", "Skill2", "Skill3"],
    "eligibility": "B.Tech / BE / MCA (ECE, CSE, EEE)",
    "salary": "Disclosed CTC or 'Not Disclosed'",
    "applyUrl": "Direct careers page or job portal link",
    "postedAt": "YYYY-MM-DD"
  }
]
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                tools=[{"google_search": {}}],
                response_mime_type="application/json",
            ),
        )
        
        jobs = json.loads(response.text)
        print(f"[Python Agent] Successfully scouted {len(jobs)} active fresher job openings.")
        return jobs
    except Exception as e:
        print(f"[Python Agent Error] Failed to run scouting agent: {e}")
        return []

if __name__ == "__main__":
    jobs = run_job_scouting_agent()
    print(json.dumps(jobs, indent=2))
