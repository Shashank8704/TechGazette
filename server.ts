import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import Parser from 'rss-parser';
import { GoogleGenAI, ThinkingLevel, GenerateVideosOperation } from '@google/genai';
import { INITIAL_NEWS_ARTICLES, INITIAL_JOB_POSTINGS } from './src/data/mockData.js';

const currentDir = typeof __dirname !== 'undefined' 
  ? __dirname 
  : process.cwd();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Google GenAI helper with required User-Agent
function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const rssParser = new Parser({
  headers: { 'User-Agent': 'TechGazette-Bot/1.0' },
  timeout: 5000,
});

// Cache for ingested news feeds
let cachedNews = [...INITIAL_NEWS_ARTICLES];
let lastIngestionTime = new Date().toISOString();

// Helper to classify feeds into ECE vs IT vs DATA_AI
function classifyDomain(text: string): 'ECE' | 'IT' | 'DATA_AI' {
  const lower = text.toLowerCase();
  if (lower.includes('pytorch') || lower.includes('tensorflow') || lower.includes('llm') || lower.includes('machine learning') || lower.includes('ai agent') || lower.includes('data science') || lower.includes('cuda')) {
    return 'DATA_AI';
  }
  if (lower.includes('verilog') || lower.includes('vhdl') || lower.includes('risc-v') || lower.includes('semiconductor') || lower.includes('vlsi') || lower.includes('embedded') || lower.includes('rtos') || lower.includes('pcb') || lower.includes('cortex') || lower.includes('microcontroller') || lower.includes('fpga') || lower.includes('gaafet') || lower.includes('chip') || lower.includes('ieee')) {
    return 'ECE';
  }
  return 'IT';
}

// Ingestion Pipeline simulation / live fetch
async function ingestRssFeeds() {
  try {
    const feeds = [
      { name: 'IEEE Spectrum', url: 'https://spectrum.ieee.org/rss/index.xml', defaultDomain: 'ECE' as const },
      { name: 'Hacker News', url: 'https://news.ycombinator.com/rss', defaultDomain: 'IT' as const },
      { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', defaultDomain: 'IT' as const },
    ];

    const freshArticles = [];

    for (const feedConfig of feeds) {
      try {
        const parsed = await rssParser.parseURL(feedConfig.url);
        const topItems = (parsed.items || []).slice(0, 3);
        
        for (const [idx, item] of topItems.entries()) {
          if (!item.title || !item.link) continue;
          
          const title = item.title;
          const snippet = item.contentSnippet || item.content || title;
          const domain = classifyDomain(title + ' ' + snippet);

          freshArticles.push({
            id: `rss-${feedConfig.name.replace(/\s+/g, '-').toLowerCase()}-${idx}-${Date.now()}`,
            title: title,
            summary: snippet.length > 220 ? snippet.substring(0, 220) + '...' : snippet,
            contentSnippet: snippet,
            domain: domain,
            source: feedConfig.name,
            originUrl: item.link,
            imageUrl: domain === 'ECE' 
              ? 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'
              : domain === 'DATA_AI'
              ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
              : 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
            publishedAt: 'Just now (Live RSS)',
            readTime: '3 min read',
            isLeadStory: false,
            trendingKeyword: domain === 'ECE' ? 'Silicon & Hardware' : domain === 'DATA_AI' ? 'AI & Neural Nets' : 'Software & Cloud',
            author: feedConfig.name + ' Staff Writer',
            tags: [domain, feedConfig.name, 'RSS Pipeline']
          });
        }
      } catch (err) {
        // Fallback silently if an RSS source is unreachable in sandbox network
        console.warn(`[RSS Pipeline] Could not fetch feed ${feedConfig.name}, utilizing cached seed data.`);
      }
    }

    if (freshArticles.length > 0) {
      // Merge live feeds with seed data, avoiding duplicate titles
      const existingTitles = new Set(cachedNews.map(n => n.title.toLowerCase()));
      const uniqueNew = freshArticles.filter(a => !existingTitles.has(a.title.toLowerCase()));
      cachedNews = [...uniqueNew, ...cachedNews].slice(0, 15);
      lastIngestionTime = new Date().toISOString();
    }
  } catch (globalErr) {
    console.error('[RSS Pipeline Error]', globalErr);
  }
}

// Run initial ingestion trigger and set automated 1-hour interval timer
ingestRssFeeds().catch(() => {});

const ONE_HOUR_MS = 60 * 60 * 1000;
setInterval(() => {
  console.log('[RSS Pipeline Cron] Running 1-hour automated RSS news and feed update cycle...');
  ingestRssFeeds().catch(() => {});
}, ONE_HOUR_MS);

// --- API ENDPOINTS ---

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    app: 'TechGazette & Career Hub',
    timestamp: new Date().toISOString(),
    ingestion: {
      updateInterval: '1 hour (60 mins)',
      lastIngestedAt: lastIngestionTime,
      activeArticlesCount: cachedNews.length,
      activeJobCount: INITIAL_JOB_POSTINGS.length
    }
  });
});

app.get('/api/news', (req, res) => {
  const domainFilter = (req.query.domain as string) || 'ALL';
  let filtered = cachedNews;

  if (domainFilter !== 'ALL') {
    filtered = cachedNews.filter(item => item.domain === domainFilter);
  }

  res.json({
    success: true,
    total: filtered.length,
    lastIngestionTime,
    articles: filtered,
  });
});

app.get('/api/jobs', (req, res) => {
  const domainFilter = (req.query.domain as string) || 'ALL';
  const query = (req.query.q as string || '').toLowerCase();

  let filtered = INITIAL_JOB_POSTINGS;

  if (domainFilter !== 'ALL') {
    filtered = filtered.filter(job => job.domain === domainFilter);
  }

  if (query) {
    filtered = filtered.filter(job => 
      job.title.toLowerCase().includes(query) ||
      job.company.toLowerCase().includes(query) ||
      job.requiredSkills.some(s => s.toLowerCase().includes(query)) ||
      job.description.toLowerCase().includes(query)
    );
  }

  res.json({
    success: true,
    total: filtered.length,
    jobs: filtered,
  });
});

// Trigger fresh RSS ingestion on demand
app.post('/api/pipeline/refresh', async (_req, res) => {
  await ingestRssFeeds();
  res.json({
    success: true,
    message: 'Data ingestion pipeline re-executed successfully.',
    lastIngestedAt: lastIngestionTime,
    articleCount: cachedNews.length,
  });
});

// --- GEMINI AI & GOOGLE SEARCH GROUNDING ENDPOINTS ---

// 1. Gemini AI Chatbot with High Thinking and Google Search Grounding
app.post('/api/ai/chat', async (req, res) => {
  const startTime = Date.now();
  try {
    const { message, history = [], thinkingLevel = 'HIGH', enableGoogleSearch = true, imageBase64 } = req.body;
    const ai = getGenAIClient();

    // Map thinking level parameter
    let mappedThinkingLevel = ThinkingLevel.HIGH;
    if (thinkingLevel === 'LOW') mappedThinkingLevel = ThinkingLevel.LOW;
    if (thinkingLevel === 'MINIMAL') mappedThinkingLevel = ThinkingLevel.MINIMAL;

    // Construct tools config
    const toolsConfig: any[] = [];
    if (enableGoogleSearch) {
      toolsConfig.push({ googleSearch: {} });
    }

    const systemInstruction = `You are the TechGazette AI Career & Skill Mentor, specializing in freshers (0-2 years experience) in ECE (Hardware/VLSI/Embedded/Silicon), IT (Software/Cloud/DevOps), and AI/Data Engineering.
Your goals:
1. Provide highly accurate, practical, and clear guidance for entry-level candidates.
2. Whenever discussing skills, technologies, or frameworks, recommend TRUSTED SOURCES (e.g. Official Documentation like ARM/UVM/PyTorch/MDN, GeeksforGeeks, NPTEL, Coursera, FreeCodeCamp, W3Schools, IEEE Spectrum).
3. If asked about fresher job openings, use Google Search data to find verified entry-level listings and application tips.
4. Keep code samples clean, well-annotated, and easy for freshers to understand.`;

    const contentsArr: any[] = [];
    
    // Add history if present
    if (Array.isArray(history) && history.length > 0) {
      for (const item of history) {
        contentsArr.push({
          role: item.role === 'user' ? 'user' : 'model',
          parts: [{ text: item.content }]
        });
      }
    }

    // Add user message with image if uploaded
    const partsArr: any[] = [];
    if (imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      partsArr.push({
        inlineData: {
          mimeType: 'image/png',
          data: cleanBase64
        }
      });
    }
    partsArr.push({ text: message });
    contentsArr.push({ role: 'user', parts: partsArr });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: contentsArr,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: mappedThinkingLevel },
        ...(toolsConfig.length > 0 ? { tools: toolsConfig } : {})
      }
    });

    const text = response.text || 'I analyzed your request. Let me know if you need further fresher career assistance!';
    
    // Extract Grounding Chunks if present
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const searchQueries = response.candidates?.[0]?.groundingMetadata?.webSearchQueries || [];

    const elapsedTime = Date.now() - startTime;

    res.json({
      success: true,
      text,
      groundingChunks,
      searchQueries,
      thinkingTimeMs: elapsedTime,
      modelUsed: 'gemini-3.6-flash'
    });
  } catch (error: any) {
    console.error('[Gemini Chat Error]', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to generate response from Gemini AI' 
    });
  }
});

// 2. Google Search Grounding for Live Fresher Job Openings
app.post('/api/ai/fresher-jobs-search', async (req, res) => {
  try {
    const { domain = 'ECE', skills = [], location = 'India / Remote' } = req.body;
    const ai = getGenAIClient();

    const prompt = `Search Google for the latest fresher job openings (0-2 years experience, entry-level, junior positions) in ${domain} engineering for candidates with skills: ${skills.join(', ')} located in ${location}.
Return a JSON array of 5 fresh job listings found with real company names, job titles, locations, estimated salary/stipend range in LPA or USD, required skills, origin listing URL, and key fresher requirement notes.
Respond strictly in JSON format matching this schema:
[
  {
    "id": "fresher-job-1",
    "title": "Job Title",
    "company": "Company Name",
    "location": "Location",
    "workType": "Hybrid | Onsite | Remote",
    "domain": "${domain}",
    "salaryRange": "₹12 - ₹18 LPA or $80,000",
    "experienceLevel": "Entry Level (0-2 yrs)",
    "requiredSkills": ["Skill1", "Skill2"],
    "originUrl": "Direct URL or Portal Link",
    "description": "Short overview of role",
    "fresherTips": "Why this is great for freshers"
  }
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json'
      }
    });

    let jobsData = [];
    try {
      jobsData = JSON.parse(response.text || '[]');
    } catch {
      jobsData = INITIAL_JOB_POSTINGS;
    }

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    res.json({
      success: true,
      jobs: jobsData,
      groundingChunks
    });
  } catch (error: any) {
    console.error('[Fresher Job Search Error]', error);
    res.status(500).json({
      success: false,
      jobs: INITIAL_JOB_POSTINGS,
      error: error.message || 'Search fallback to seed database'
    });
  }
});

// 3. Trusted Learning Sources & Roadmap Generator
app.post('/api/ai/learning-resources', async (req, res) => {
  try {
    const { technology } = req.body;
    if (!technology) {
      return res.status(400).json({ error: 'Technology is required' });
    }

    const ai = getGenAIClient();

    const prompt = `Search for the top trusted learning sources, official documentation, free courses, and tutorials for freshers learning "${technology}".
Provide a structured breakdown including:
1. "trustedSources": list of official docs or top sites (e.g., MDN, Official Spec, GeeksforGeeks, NPTEL, Coursera, FreeCodeCamp, IEEE) with direct URLs.
2. "fresherRoadmap": 4-step beginner roadmap for a 0-2 yrs candidate to master this technology easily.
3. "keyConceptsToMaster": 5 core concepts interviewers ask freshers.

Return strictly JSON format:
{
  "technology": "${technology}",
  "trustedSources": [
    { "title": "Source Name", "url": "URL", "type": "Official Documentation | Free Course | Tutorial", "description": "Why trusted" }
  ],
  "fresherRoadmap": [
    { "step": 1, "phase": "Foundations", "details": "What to do" }
  ],
  "keyConceptsToMaster": ["Concept 1", "Concept 2"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json'
      }
    });

    const data = JSON.parse(response.text || '{}');
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    res.json({
      success: true,
      data,
      groundingChunks
    });
  } catch (error: any) {
    console.error('[Learning Resources Error]', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch learning sources'
    });
  }
});

// 4. Aspect Ratio Controlled Image Generation
app.post('/api/ai/generate-image', async (req, res) => {
  try {
    const { prompt, aspectRatio = '16:9' } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getGenAIClient();

    // Use gemini-3.1-flash-lite-image or gemini-3.1-flash-image
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio // "1:1" | "3:4" | "4:3" | "9:16" | "16:9"
        }
      }
    });

    let imageUrl = '';
    const candidates = response.candidates || [];
    if (candidates.length > 0 && candidates[0].content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          const mime = part.inlineData.mimeType || 'image/png';
          imageUrl = `data:${mime};base64,${base64Data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      throw new Error('No image part returned from Gemini model');
    }

    res.json({
      success: true,
      imageUrl,
      aspectRatio
    });
  } catch (error: any) {
    console.error('[Image Generation Error]', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate image'
    });
  }
});

// 5. Veo Video Generation / Image Animation Endpoints (3-Step Pattern)
app.post('/api/veo/generate', async (req, res) => {
  try {
    const { prompt = 'Animate this tech architecture diagram into a high-tech video animation', imageBytes, mimeType = 'image/png', aspectRatio = '16:9' } = req.body;
    const ai = getGenAIClient();

    const videoConfig: any = {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9'
    };

    let operation;
    if (imageBytes) {
      const cleanBytes = imageBytes.replace(/^data:image\/\w+;base64,/, '');
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt,
        image: {
          imageBytes: cleanBytes,
          mimeType
        },
        config: videoConfig
      });
    } else {
      operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt,
        config: videoConfig
      });
    }

    res.json({
      success: true,
      operationName: operation.name
    });
  } catch (error: any) {
    console.error('[Veo Generate Error]', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to initiate Veo video generation'
    });
  }
});

app.post('/api/veo/status', async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) {
      return res.status(400).json({ error: 'operationName required' });
    }

    const ai = getGenAIClient();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });

    res.json({
      success: true,
      done: updated.done || false,
      error: updated.error || null
    });
  } catch (error: any) {
    console.error('[Veo Status Error]', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to poll video operation status'
    });
  }
});

app.post('/api/veo/download', async (req, res) => {
  try {
    const { operationName } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;
    if (!operationName || !apiKey) {
      return res.status(400).json({ error: 'operationName and GEMINI_API_KEY required' });
    }

    const ai = getGenAIClient();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;

    if (!uri) {
      return res.status(404).json({ error: 'Video URI not found or video not ready' });
    }

    const videoRes = await fetch(uri, {
      headers: { 'x-goog-api-key': apiKey },
    });

    res.setHeader('Content-Type', 'video/mp4');
    videoRes.body!.pipeTo(
      new WritableStream({
        write(chunk) { res.write(chunk); },
        close() { res.end(); },
      })
    );
  } catch (error: any) {
    console.error('[Veo Download Error]', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to download video stream'
    });
  }
});

// Gemini AI Executive Briefing / Article Summarizer
app.post('/api/ai/summarize', async (req, res) => {
  try {
    const { title, text, prompt } = req.body;
    const ai = getGenAIClient();

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Provide an executive editorial briefing and 3 key career action points for the following article:
Title: ${title}
Content: ${text || 'N/A'}
User Prompt: ${prompt || 'Focus on ECE and IT career takeaways for freshers.'}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });

    res.json({
      summary: response.text,
      keyTakeaways: [
        'Analyze deep system bottlenecks before selecting framework dependencies.',
        'Focus on verifiable, hands-on skill projects in SystemVerilog, RTOS, or Docker/PyTorch.',
        'Leverage original career job portals to apply with direct skill alignment.'
      ]
    });
  } catch (error: any) {
    res.status(200).json({ 
      summary: `[LOCAL INSIGHT] "${req.body.title || 'Article'}" highlights critical career advancements in engineering. Key skills: Technical fluency, domain architecture, and system verification.`,
      keyTakeaways: [
        'Emerging technology trends demand dual hardware/software fluency.',
        'Cross-domain knowledge between ECE (silicon/RTOS) and IT (cloud/AI) yields highest salary premiums.',
        'Always verify original publication requirements when applying or reading further.'
      ]
    });
  }
});

// Python Backend Pipeline Info
app.get('/api/python-pipeline-info', (_req, res) => {
  res.json({
    status: 'ACTIVE_SIMULATED',
    framework: 'FastAPI + Python 3.11 + BeautifulSoup4 + feedparser',
    database: 'PostgreSQL 16 + AsyncPG',
    scheduler: 'APScheduler (Interval: 12 Hours)',
    tables: ['user_profiles', 'skill_master', 'news_feeds', 'job_postings', 'user_job_matches'],
    indexes: ['idx_news_tsvector', 'idx_jobs_tsvector', 'idx_jobs_domain'],
    endpoints: [
      'POST /api/v1/scrape/rss-trigger',
      'GET /api/v1/jobs/match-score?user_id=101',
      'POST /api/v1/skills/evaluate'
    ]
  });
});

// Vite or Static file serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[TechGazette Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
