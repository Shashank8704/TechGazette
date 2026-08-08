import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DomainType, ViewMode, UserProfile, NewsArticle, JobPosting } from './types';
import { INITIAL_NEWS_ARTICLES, INITIAL_JOB_POSTINGS } from './data/mockData';
import { Header } from './components/Header';
import { NewspaperView } from './components/NewspaperView';
import { JobMatrixView } from './components/JobMatrixView';
import { SkillMatcherWorkbench } from './components/SkillMatcherWorkbench';
import { LearningHubView } from './components/LearningHubView';
import { GeminiMentorChat } from './components/GeminiMentorChat';
import { PreferencesDrawer } from './components/PreferencesDrawer';
import { PythonPipelineModal } from './components/PythonPipelineModal';
import { ArticleModal } from './components/ArticleModal';
import { AuthModal } from './components/AuthModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { calculateJobMatch } from './utils/skillMatcher';
import { Sparkles } from 'lucide-react';

function AppContent() {
  const { userProfile, saveProfileToFirestore } = useAuth();
  const [currentDomain, setCurrentDomain] = useState<DomainType>('ALL');
  const [viewMode, setViewMode] = useState<ViewMode>('newspaper');
  
  const [articles, setArticles] = useState<NewsArticle[]>(INITIAL_NEWS_ARTICLES);
  const [jobs, setJobs] = useState<JobPosting[]>(INITIAL_JOB_POSTINGS);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [modalItem, setModalItem] = useState<{ item: NewsArticle | JobPosting; type: 'article' | 'job' } | null>(null);

  // Floating Chatbot Modal state
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [chatTopic, setChatTopic] = useState<string | undefined>(undefined);

  // Fetch live articles from Express API endpoint
  const fetchArticles = async (domainFilter: DomainType = currentDomain) => {
    try {
      const res = await fetch(`/api/news?domain=${domainFilter}`);
      if (res.ok) {
        const data = await res.json();
        if (data.articles && data.articles.length > 0) {
          setArticles(data.articles);
        }
      }
    } catch (err) {
      console.warn('[TechGazette] Utilizing cached news data');
    }
  };

  useEffect(() => {
    fetchArticles(currentDomain);
  }, [currentDomain]);

  // Save profile to Firestore and local state
  const handleSaveProfile = async (newProfile: UserProfile) => {
    await saveProfileToFirestore(newProfile);
  };

  const handleAddSkillToProfile = (skillName: string) => {
    if (!userProfile.selectedSkills.includes(skillName)) {
      const updated = {
        ...userProfile,
        selectedSkills: [...userProfile.selectedSkills, skillName],
      };
      handleSaveProfile(updated);
    }
  };

  const handleRemoveSkillFromProfile = (skillName: string) => {
    const updated = {
      ...userProfile,
      selectedSkills: userProfile.selectedSkills.filter(s => s !== skillName),
    };
    handleSaveProfile(updated);
  };

  const handleNavigateToLearning = (skill: string) => {
    setViewMode('learning_hub');
  };

  const handleOpenChatWithTopic = (topic: string) => {
    setChatTopic(topic);
    setIsFloatingChatOpen(true);
  };

  const handleUpdateJobsFromLiveSearch = (newJobs: JobPosting[]) => {
    setJobs(newJobs);
  };

  // Pipeline re-ingestion trigger
  const handleRefreshPipeline = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/pipeline/refresh', { method: 'POST' });
      if (res.ok) {
        await fetchArticles(currentDomain);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Top match info calculation
  const topMatchScore = Math.max(
    ...jobs.map(j => calculateJobMatch(j, userProfile).matchPercentage),
    0
  );

  return (
    <div className="min-h-screen bg-[#F8F7F2] font-sans text-[#1a1a1a] selection:bg-black selection:text-[#F8F7F2] relative pb-16">
      {/* Header & Masthead */}
      <Header
        currentDomain={currentDomain}
        onDomainChange={setCurrentDomain}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        userProfile={userProfile}
        onOpenPreferences={() => setIsPreferencesOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onRefreshPipeline={handleRefreshPipeline}
        isRefreshing={isRefreshing}
        matchCountInfo={{ topMatch: topMatchScore, totalJobs: jobs.length }}
      />

      {/* Main View Container */}
      <main className="mx-auto max-w-7xl py-6 px-2 sm:px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {viewMode === 'newspaper' && (
              <NewspaperView
                articles={articles}
                onSelectArticleForSummary={article => setModalItem({ item: article, type: 'article' })}
                onRefreshPipeline={handleRefreshPipeline}
                isRefreshing={isRefreshing}
              />
            )}

            {viewMode === 'job_matrix' && (
              <JobMatrixView
                jobs={currentDomain === 'ALL' ? jobs : jobs.filter(j => j.domain === currentDomain || currentDomain === 'ALL')}
                userProfile={userProfile}
                onOpenPreferences={() => setIsPreferencesOpen(true)}
                onSelectJobForDetail={job => setModalItem({ item: job, type: 'job' })}
                onNavigateToLearning={handleNavigateToLearning}
                onUpdateJobsFromLiveSearch={handleUpdateJobsFromLiveSearch}
              />
            )}

            {viewMode === 'learning_hub' && (
              <LearningHubView
                onOpenChatWithTopic={handleOpenChatWithTopic}
              />
            )}

            {viewMode === 'ai_mentor' && (
              <GeminiMentorChat
                initialTopic={chatTopic}
              />
            )}

            {viewMode === 'skill_workbench' && (
              <SkillMatcherWorkbench
                userProfile={userProfile}
                jobs={jobs}
                onAddSkillToProfile={handleAddSkillToProfile}
                onRemoveSkillFromProfile={handleRemoveSkillFromProfile}
              />
            )}

            {viewMode === 'python_pipeline' && (
              <PythonPipelineModal />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Gemini AI Mentor Trigger Button (Bottom Right) */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setIsFloatingChatOpen(!isFloatingChatOpen)}
          className="bg-yellow-400 text-black font-mono font-bold text-xs p-3.5 rounded-full border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-300 transition-all flex items-center gap-2"
          title="Open Gemini AI Career & Skill Mentor"
        >
          <Sparkles className="h-5 w-5 animate-pulse text-black" />
          <span className="hidden sm:inline font-bold">Ask Gemini Mentor</span>
        </button>
      </div>

      {/* Floating Chatbot Overlay Modal */}
      {isFloatingChatOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-4xl relative">
            <GeminiMentorChat
              initialTopic={chatTopic}
              isOpenAsModal={true}
              onCloseModal={() => setIsFloatingChatOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 border-t-2 border-black bg-black text-[#F8F7F2] py-10 px-4">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-xl font-black italic text-white">
              TechGazette & Career Hub
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-md font-mono">
              A unified daily tech chronicle, RSS scraper pipeline, and skill-matching engine for Electronics & IT Engineering graduates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
            <button onClick={() => setViewMode('newspaper')} className="hover:underline">Editorial Gazette</button>
            <span>•</span>
            <button onClick={() => setViewMode('job_matrix')} className="hover:underline">Job Matrix</button>
            <span>•</span>
            <button onClick={() => setViewMode('skill_workbench')} className="hover:underline">Skill Simulator</button>
            <span>•</span>
            <button onClick={() => setViewMode('python_pipeline')} className="hover:underline">Python Service</button>
          </div>
        </div>
      </footer>

      {/* Slide-over Preferences Drawer Modal */}
      <PreferencesDrawer
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        userProfile={userProfile}
        onSaveProfile={handleSaveProfile}
      />

      {/* Auth & Cloud Sync Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Reader & Briefing Modal */}
      {modalItem && (
        <ArticleModal
          item={modalItem.item}
          type={modalItem.type}
          onClose={() => setModalItem(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
