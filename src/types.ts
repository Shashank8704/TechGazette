export type DomainType = 'ALL' | 'ECE' | 'IT' | 'DATA_AI';

export type WorkType = 'Onsite' | 'Hybrid' | 'Remote';

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  contentSnippet?: string;
  domain: 'ECE' | 'IT' | 'DATA_AI';
  source: string;
  sourceLogo?: string;
  originUrl: string;
  imageUrl: string;
  publishedAt: string;
  readTime: string;
  isLeadStory?: boolean;
  trendingKeyword?: string;
  author?: string;
  tags: string[];
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  workType: WorkType;
  domain: 'ECE' | 'IT' | 'DATA_AI';
  salaryRange: string;
  experienceLevel: 'Entry Level (0-2 yrs)' | 'Mid Level (2-5 yrs)' | 'Senior Level (5+ yrs)';
  requiredSkills: string[];
  originUrl: string;
  postedDate: string;
  description: string;
  companyDescription?: string;
  matchScore?: number;
  matchedSkills?: string[];
  missingSkills?: string[];
}

export interface UserProfile {
  name: string;
  domain: 'ECE' | 'IT' | 'BOTH';
  experienceLevel: 'Entry Level (0-2 yrs)' | 'Mid Level (2-5 yrs)' | 'Senior Level (5+ yrs)';
  selectedSkills: string[];
  targetRole: string;
  preferredWorkType: 'ALL' | WorkType;
  locationPreference: string;
}

export interface SkillOption {
  id: string;
  name: string;
  domain: 'ECE' | 'IT' | 'BOTH';
  category: 'VLSI & Silicon' | 'Embedded & RTOS' | 'Core Electronics & Wireless' | 'Software Engineering' | 'Cloud, DevOps & Security' | 'Data, AI & Machine Learning';
}

export interface MatchResult {
  jobId: string;
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  scoreBreakdown: {
    skillMatchPercentage: number;
    domainMultiplier: number;
    experienceWeight: number;
  };
}

export type ViewMode = 'newspaper' | 'job_matrix' | 'skill_workbench' | 'learning_hub' | 'ai_mentor' | 'python_pipeline';

export interface TrustedSource {
  title: string;
  url: string;
  type: string;
  description: string;
}

export interface LearningRoadmapData {
  technology: string;
  trustedSources: TrustedSource[];
  fresherRoadmap: { step: number; phase: string; details: string }[];
  keyConceptsToMaster: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  thinkingLevel?: 'HIGH' | 'LOW' | 'MINIMAL';
  searchQueries?: string[];
  groundingChunks?: { web?: { uri?: string; title?: string } }[];
  imageBase64?: string;
  thinkingTimeMs?: number;
}
