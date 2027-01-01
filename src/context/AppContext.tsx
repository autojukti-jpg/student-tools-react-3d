import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Announcement,
  AssignmentTask,
  CommunityPost,
  CountryCode,
  GpaRecord,
  JobOpportunity,
  Language,
  PlanTier,
  Scholarship,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../types';
import {
  CAREER_OPPORTUNITIES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_COMMUNITY_POSTS,
  VERIFIED_SCHOLARSHIPS,
} from '../data/platformData';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  country: CountryCode;
  setCountry: (country: CountryCode) => void;
  user: UserProfile | null;
  login: (email: string, name: string, role?: UserRole) => void;
  logout: () => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  setPlan: (plan: PlanTier) => void;
  scholarships: Scholarship[];
  addScholarship: (s: Scholarship) => void;
  savedScholarshipIds: string[];
  toggleSaveScholarship: (id: string) => void;
  jobs: JobOpportunity[];
  savedJobStatuses: Record<string, JobOpportunity['status']>;
  updateJobStatus: (id: string, status: JobOpportunity['status']) => void;
  gpaHistory: GpaRecord[];
  addGpaRecord: (record: Omit<GpaRecord, 'id' | 'createdAt'>) => void;
  assignments: AssignmentTask[];
  addAssignment: (task: Omit<AssignmentTask, 'id'>) => void;
  toggleAssignment: (id: string) => void;
  posts: CommunityPost[];
  addPost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'replies'>) => void;
  reportPost: (id: string, reason: string) => void;
  deletePost: (id: string) => void;
  announcements: Announcement[];
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'createdAt'>) => void;
  toolUsageCounts: Record<string, number>;
  trackToolUsage: (toolName: string) => void;
  toggleFavouriteTool: (toolId: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_USER: UserProfile = {
  id: 'usr-demo-1',
  name: 'Student Member',
  email: 'student@autojukti.com',
  role: 'student',
  country: 'BD',
  plan: 'free',
  university: 'University of Dhaka / Global Applicant',
  major: 'Computer Science & Engineering',
  learningGoals: ['Complete IELTS Academic 7.5+', 'Apply for DAAD / Chevening', 'Maintain CGPA 3.75+'],
  favouriteTools: ['calculators', 'scholarships', 'ai-study', 'cv-builder'],
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('st_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('st_lang');
    return saved === 'bn' ? 'bn' : 'en';
  });
  const [country, setCountry] = useState<CountryCode>(() => {
    return (localStorage.getItem('st_country') as CountryCode) || 'BD';
  });
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('st_user');
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const [scholarships, setScholarships] = useState<Scholarship[]>(VERIFIED_SCHOLARSHIPS);
  const [savedScholarshipIds, setSavedScholarshipIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('st_saved_sch');
    return saved ? JSON.parse(saved) : ['sch-chevening', 'sch-pmeat-bd'];
  });
  const [jobs] = useState<JobOpportunity[]>(CAREER_OPPORTUNITIES);
  const [savedJobStatuses, setSavedJobStatuses] = useState<Record<string, JobOpportunity['status']>>({
    'job-bd-bpsc': 'Saved',
    'job-global-gsoc': 'Applied',
  });
  const [gpaHistory, setGpaHistory] = useState<GpaRecord[]>(() => {
    const saved = localStorage.getItem('st_gpa_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [assignments, setAssignments] = useState<AssignmentTask[]>([
    {
      id: 'task-1',
      title: 'IELTS Writing Task 2 Practice Essay',
      course: 'IELTS Prep',
      dueDate: '2027-01-08',
      type: 'Assignment',
      completed: false,
    },
    {
      id: 'task-2',
      title: 'Data Structures Midterm Exam',
      course: 'CSE-204',
      dueDate: '2027-01-15',
      type: 'Exam',
      completed: false,
    },
  ]);
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [toolUsageCounts, setToolUsageCounts] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('st_tool_usage');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('st_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('st_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('st_country', country);
  }, [country]);

  useEffect(() => {
    if (user) localStorage.setItem('st_user', JSON.stringify(user));
    else localStorage.removeItem('st_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('st_saved_sch', JSON.stringify(savedScholarshipIds));
  }, [savedScholarshipIds]);

  useEffect(() => {
    localStorage.setItem('st_gpa_history', JSON.stringify(gpaHistory));
  }, [gpaHistory]);

  useEffect(() => {
    localStorage.setItem('st_tool_usage', JSON.stringify(toolUsageCounts));
  }, [toolUsageCounts]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const login = (email: string, name: string, role: UserRole = 'student') => {
    setUser({
      ...DEFAULT_USER,
      id: `usr-${Date.now()}`,
      email,
      name,
      role,
      country,
    });
  };

  const logout = () => setUser(null);

  const updateProfile = (partial: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : null));
  };

  const setPlan = (plan: PlanTier) => {
    updateProfile({ plan });
  };

  const addScholarship = (s: Scholarship) => {
    setScholarships((prev) => [s, ...prev]);
  };

  const toggleSaveScholarship = (id: string) => {
    setSavedScholarshipIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const updateJobStatus = (id: string, status: JobOpportunity['status']) => {
    setSavedJobStatuses((prev) => ({ ...prev, [id]: status }));
  };

  const addGpaRecord = (record: Omit<GpaRecord, 'id' | 'createdAt'>) => {
    setGpaHistory((prev) => [
      {
        ...record,
        id: `gpa-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
      },
      ...prev,
    ]);
  };

  const addAssignment = (task: Omit<AssignmentTask, 'id'>) => {
    setAssignments((prev) => [{ ...task, id: `task-${Date.now()}` }, ...prev]);
  };

  const toggleAssignment = (id: string) => {
    setAssignments((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const addPost = (post: Omit<CommunityPost, 'id' | 'createdAt' | 'replies'>) => {
    setPosts((prev) => [
      {
        ...post,
        id: `post-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
        replies: 0,
      },
      ...prev,
    ]);
  };

  const reportPost = (id: string, reason: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, reported: true, reportReason: reason } : p))
    );
  };

  const deletePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const addAnnouncement = (ann: Omit<Announcement, 'id' | 'createdAt'>) => {
    setAnnouncements((prev) => [
      { ...ann, id: `ann-${Date.now()}`, createdAt: new Date().toISOString().split('T')[0] },
      ...prev,
    ]);
  };

  const trackToolUsage = (toolName: string) => {
    setToolUsageCounts((prev) => ({
      ...prev,
      [toolName]: (prev[toolName] || 0) + 1,
    }));
  };

  const toggleFavouriteTool = (toolId: string) => {
    if (!user) return;
    const exists = user.favouriteTools.includes(toolId);
    updateProfile({
      favouriteTools: exists
        ? user.favouriteTools.filter((t) => t !== toolId)
        : [...user.favouriteTools, toolId],
    });
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        language,
        setLanguage,
        country,
        setCountry,
        user,
        login,
        logout,
        updateProfile,
        setPlan,
        scholarships,
        addScholarship,
        savedScholarshipIds,
        toggleSaveScholarship,
        jobs,
        savedJobStatuses,
        updateJobStatus,
        gpaHistory,
        addGpaRecord,
        assignments,
        addAssignment,
        toggleAssignment,
        posts,
        addPost,
        reportPost,
        deletePost,
        announcements,
        addAnnouncement,
        toolUsageCounts,
        trackToolUsage,
        toggleFavouriteTool,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
