import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, addDoc, deleteDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../lib/firebase';
import { UserProfile, JobPosting, NewsArticle } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
  saveProfileToFirestore: (profile: UserProfile) => Promise<void>;
  savedJobs: JobPosting[];
  bookmarkedArticles: NewsArticle[];
  toggleSaveJob: (job: JobPosting) => Promise<void>;
  toggleBookmarkArticle: (article: NewsArticle) => Promise<void>;
  isJobSaved: (jobId: string) => boolean;
  isArticleBookmarked: (articleId: string) => boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Fresher Candidate',
  domain: 'BOTH',
  experienceLevel: 'Entry Level (0-2 yrs)',
  selectedSkills: [
    'SystemVerilog',
    'Python',
    'Embedded C / C++',
    'JavaScript / TypeScript',
    'React / Next.js',
    'ARM Cortex-M / RISC-V Architecture'
  ],
  targetRole: 'Hardware & Systems Software Engineer',
  preferredWorkType: 'ALL',
  locationPreference: 'Hyderabad, India'
};

const getInitialProfile = (): UserProfile => {
  try {
    const saved = localStorage.getItem('techgazette_user_profile');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.warn('Could not read user profile from local storage');
  }
  return DEFAULT_PROFILE;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfileState] = useState<UserProfile>(getInitialProfile);
  const [savedJobs, setSavedJobs] = useState<JobPosting[]>([]);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<NewsArticle[]>([]);

  const setUserProfile = (profile: UserProfile) => {
    setUserProfileState(profile);
    try {
      localStorage.setItem('techgazette_user_profile', JSON.stringify(profile));
    } catch (e) {}
  };

  // Listen to auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await loadUserData(currentUser);
      } else {
        setSavedJobs([]);
        setBookmarkedArticles([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Fetch profile, saved jobs, and bookmarks from Firestore
  const loadUserData = async (currentUser: User) => {
    try {
      // 1. Profile
      const profileRef = doc(db, 'user_profiles', currentUser.uid);
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        const data = profileSnap.data();
        setUserProfile({
          name: data.name || currentUser.displayName || 'ECE Candidate',
          domain: data.domain || 'BOTH',
          experienceLevel: data.experienceLevel || 'Entry Level (0-2 yrs)',
          selectedSkills: data.selectedSkills || DEFAULT_PROFILE.selectedSkills,
          targetRole: data.targetRole || 'Engineering Specialist',
          preferredWorkType: data.preferredWorkType || 'ALL',
          locationPreference: data.locationPreference || 'Hyderabad, India'
        });
      } else {
        // Create initial Firestore doc
        const newProfile = {
          ...DEFAULT_PROFILE,
          name: currentUser.displayName || currentUser.email?.split('@')[0] || 'ECE Candidate',
          email: currentUser.email || ''
        };
        await setDoc(profileRef, {
          ...newProfile,
          id: currentUser.uid,
          updatedAt: new Date().toISOString()
        });
        setUserProfile(newProfile);
      }

      // 2. Saved Jobs
      const jobsQ = query(collection(db, 'saved_jobs'), where('userId', '==', currentUser.uid));
      const jobsSnap = await getDocs(jobsQ);
      const loadedJobs: JobPosting[] = jobsSnap.docs.map(doc => doc.data() as JobPosting);
      setSavedJobs(loadedJobs);

      // 3. Bookmarked Articles
      const articlesQ = query(collection(db, 'bookmarked_articles'), where('userId', '==', currentUser.uid));
      const articlesSnap = await getDocs(articlesQ);
      const loadedArticles: NewsArticle[] = articlesSnap.docs.map(doc => doc.data() as NewsArticle);
      setBookmarkedArticles(loadedArticles);

    } catch (err) {
      console.error('Error loading Firestore data:', err);
    }
  };

  const saveProfileToFirestore = async (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    if (user) {
      try {
        const profileRef = doc(db, 'user_profiles', user.uid);
        await setDoc(profileRef, {
          ...newProfile,
          id: user.uid,
          email: user.email || '',
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error('Failed to save profile to Firestore:', err);
      }
    }
  };

  const isJobSaved = (jobId: string) => {
    return savedJobs.some(j => j.id === jobId);
  };

  const toggleSaveJob = async (job: JobPosting) => {
    if (!user) {
      alert('Please sign in to save job openings to your cloud database!');
      return;
    }

    const existing = savedJobs.find(j => j.id === job.id);
    if (existing) {
      // Remove
      setSavedJobs(prev => prev.filter(j => j.id !== job.id));
      try {
        const q = query(
          collection(db, 'saved_jobs'), 
          where('userId', '==', user.uid), 
          where('id', '==', job.id)
        );
        const snap = await getDocs(q);
        snap.forEach(async (d) => {
          await deleteDoc(d.ref);
        });
      } catch (e) {
        console.error('Error deleting saved job:', e);
      }
    } else {
      // Add
      setSavedJobs(prev => [...prev, job]);
      try {
        await addDoc(collection(db, 'saved_jobs'), {
          ...job,
          userId: user.uid,
          jobId: job.id,
          savedAt: new Date().toISOString()
        });
      } catch (e) {
        console.error('Error saving job:', e);
      }
    }
  };

  const isArticleBookmarked = (articleId: string) => {
    return bookmarkedArticles.some(a => a.id === articleId);
  };

  const toggleBookmarkArticle = async (article: NewsArticle) => {
    if (!user) {
      alert('Please sign in to bookmark articles to your cloud database!');
      return;
    }

    const existing = bookmarkedArticles.find(a => a.id === article.id);
    if (existing) {
      setBookmarkedArticles(prev => prev.filter(a => a.id !== article.id));
      try {
        const q = query(
          collection(db, 'bookmarked_articles'), 
          where('userId', '==', user.uid), 
          where('id', '==', article.id)
        );
        const snap = await getDocs(q);
        snap.forEach(async (d) => {
          await deleteDoc(d.ref);
        });
      } catch (e) {
        console.error('Error removing bookmark:', e);
      }
    } else {
      setBookmarkedArticles(prev => [...prev, article]);
      try {
        await addDoc(collection(db, 'bookmarked_articles'), {
          ...article,
          userId: user.uid,
          articleId: article.id,
          savedAt: new Date().toISOString()
        });
      } catch (e) {
        console.error('Error bookmarking article:', e);
      }
    }
  };

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error('Google Sign in error:', err);
      alert(err.message || 'Failed to sign in with Google');
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    if (cred.user) {
      const profileRef = doc(db, 'user_profiles', cred.user.uid);
      const newProfile = {
        ...DEFAULT_PROFILE,
        name,
        email
      };
      await setDoc(profileRef, {
        ...newProfile,
        id: cred.user.uid,
        updatedAt: new Date().toISOString()
      });
      setUserProfile(newProfile);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        userProfile,
        setUserProfile,
        saveProfileToFirestore,
        savedJobs,
        bookmarkedArticles,
        toggleSaveJob,
        toggleBookmarkArticle,
        isJobSaved,
        isArticleBookmarked,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
