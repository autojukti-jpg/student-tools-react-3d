import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { authRedirectUrl, supabase } from '../lib/supabase';
import {
  Announcement,
  AssignmentTask,
  CommunityAnswer,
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
import { CAREER_OPPORTUNITIES, VERIFIED_SCHOLARSHIPS } from '../data/platformData';

/**
 * Real account + database wiring.
 *
 * Login uses the same Student Tools account as student.autojukti.com
 * (email/password + Google). Profile, plan and role come from the
 * `profiles` table — nobody can switch themselves to admin or premium.
 * Personal lists (saved scholarships/jobs, GPA history, assignments,
 * goals, favourites) sync to the account, community posts live in the
 * shared `community_questions` table, and announcements come from
 * `site_meta`, so this app and the main site share one database.
 */

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  country: CountryCode;
  setCountry: (country: CountryCode) => void;
  user: UserProfile | null;
  authLoading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (name: string, email: string, password: string) => Promise<string | null>;
  signInWithGoogle: () => Promise<string | null>;
  resetPassword: (email: string) => Promise<string | null>;
  passwordRecovery: boolean;
  setNewPassword: (password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  updateProfile: (partial: Partial<UserProfile>) => void;
  scholarships: Scholarship[];
  addScholarship: (s: Scholarship) => Promise<string | null>;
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
  deleteAssignment: (id: string) => void;
  posts: CommunityPost[];
  postsLoading: boolean;
  addPost: (
    post: Omit<CommunityPost, 'id' | 'createdAt' | 'replies' | 'author' | 'userId'>
  ) => Promise<string | null>;
  reportPost: (id: string, reason: string) => Promise<string | null>;
  deletePost: (id: string) => Promise<string | null>;
  answers: CommunityAnswer[];
  likeCounts: Record<string, number>;
  myLikes: string[];
  addAnswer: (questionId: string, body: string) => Promise<string | null>;
  deleteAnswer: (id: string) => Promise<string | null>;
  toggleLike: (targetType: 'question' | 'answer', targetId: string) => Promise<string | null>;
  markBestAnswer: (questionId: string, answerId: string | null) => Promise<string | null>;
  announcements: Announcement[];
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'createdAt'>) => Promise<string | null>;
  toolUsageCounts: Record<string, number>;
  trackToolUsage: (toolName: string) => void;
  toggleFavouriteTool: (toolId: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const ADMIN_EMAIL = 'autojukti@gmail.com';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface SyncedState {
  savedScholarshipIds?: string[];
  savedJobStatuses?: Record<string, JobOpportunity['status']>;
  gpaHistory?: GpaRecord[];
  assignments?: AssignmentTask[];
  learningGoals?: string[];
  favouriteTools?: string[];
  university?: string;
  major?: string;
  country?: CountryCode;
  toolUsageCounts?: Record<string, number>;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    localStorage.getItem('st_theme') === 'dark' ? 'dark' : 'light'
  );
  // English only (owner's order, 1 Jan 2027): no Bangla UI text.
  const [language, setLanguage] = useState<Language>('en');
  const [country, setCountry] = useState<CountryCode>(
    () => (localStorage.getItem('st_country') as CountryCode) || 'GLOBAL'
  );
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [scholarships, setScholarships] = useState<Scholarship[]>(VERIFIED_SCHOLARSHIPS);
  const [savedScholarshipIds, setSavedScholarshipIds] = useState<string[]>(() =>
    readLocal('st_saved_sch', [])
  );
  const [jobs] = useState<JobOpportunity[]>(CAREER_OPPORTUNITIES);
  const [savedJobStatuses, setSavedJobStatuses] = useState<
    Record<string, JobOpportunity['status']>
  >(() => readLocal('st_job_status', {}));
  const [gpaHistory, setGpaHistory] = useState<GpaRecord[]>(() =>
    readLocal('st_gpa_history', [])
  );
  const [assignments, setAssignments] = useState<AssignmentTask[]>(() =>
    readLocal('st_assignments', [])
  );
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [answers, setAnswers] = useState<CommunityAnswer[]>([]);
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [myLikes, setMyLikes] = useState<string[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [toolUsageCounts, setToolUsageCounts] = useState<Record<string, number>>(() =>
    readLocal('st_tool_usage', {})
  );

  // Which account the synced lists currently belong to (guards the
  // account-save effect from overwriting a fresh login with guest data).
  const syncedForRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('st_theme', theme);
  }, [theme]);
  useEffect(() => localStorage.setItem('st_lang', language), [language]);
  useEffect(() => localStorage.setItem('st_country', country), [country]);
  useEffect(
    () => localStorage.setItem('st_saved_sch', JSON.stringify(savedScholarshipIds)),
    [savedScholarshipIds]
  );
  useEffect(
    () => localStorage.setItem('st_job_status', JSON.stringify(savedJobStatuses)),
    [savedJobStatuses]
  );
  useEffect(
    () => localStorage.setItem('st_gpa_history', JSON.stringify(gpaHistory)),
    [gpaHistory]
  );
  useEffect(
    () => localStorage.setItem('st_assignments', JSON.stringify(assignments)),
    [assignments]
  );
  useEffect(
    () => localStorage.setItem('st_tool_usage', JSON.stringify(toolUsageCounts)),
    [toolUsageCounts]
  );

  const applySyncedState = useCallback((s: SyncedState) => {
    if (Array.isArray(s.savedScholarshipIds))
      setSavedScholarshipIds((prev) => [...new Set([...prev, ...s.savedScholarshipIds!])]);
    if (s.savedJobStatuses)
      setSavedJobStatuses((prev) => ({ ...s.savedJobStatuses, ...prev }));
    if (Array.isArray(s.gpaHistory) && s.gpaHistory.length) setGpaHistory(s.gpaHistory);
    if (Array.isArray(s.assignments) && s.assignments.length) setAssignments(s.assignments);
    if (s.toolUsageCounts) setToolUsageCounts(s.toolUsageCounts);
    if (s.country) setCountry(s.country);
  }, []);

  const loadProfile = useCallback(
    async (authUser: User) => {
      const meta = (authUser.user_metadata || {}) as Record<string, unknown>;
      const metaName =
        (typeof meta.full_name === 'string' && meta.full_name) ||
        (typeof meta.name === 'string' && meta.name) ||
        '';
      // Make sure a profiles row exists so the account shows in Admin.
      await supabase
        .from('profiles')
        .upsert(
          { id: authUser.id, email: authUser.email ?? null, name: metaName || null },
          { onConflict: 'id', ignoreDuplicates: true }
        )
        .then(
          () => undefined,
          () => undefined
        );
      const { data: profile } = await supabase
        .from('profiles')
        .select('name,email,plan,plan_until,role,photo_url,education_level')
        .eq('id', authUser.id)
        .maybeSingle();

      const email = authUser.email || profile?.email || '';
      const role: UserRole =
        email.toLowerCase() === ADMIN_EMAIL || profile?.role === 'admin'
          ? 'admin'
          : profile?.role === 'moderator'
            ? 'moderator'
            : 'student';
      const plan: PlanTier =
        profile?.plan === 'paid' &&
        (!profile.plan_until || new Date(profile.plan_until) > new Date())
          ? 'premium'
          : 'free';
      const synced = (meta.react3d || {}) as SyncedState;

      syncedForRef.current = authUser.id;
      applySyncedState(synced);
      setUser({
        id: authUser.id,
        name: profile?.name || metaName || email.split('@')[0] || 'Student',
        email,
        role,
        country: synced.country || country,
        plan,
        university: synced.university || '',
        major: synced.major || (profile?.education_level as string) || '',
        learningGoals: Array.isArray(synced.learningGoals) ? synced.learningGoals : [],
        favouriteTools: Array.isArray(synced.favouriteTools) ? synced.favouriteTools : [],
        photoUrl:
          profile?.photo_url ||
          (typeof meta.avatar_url === 'string' ? meta.avatar_url : undefined),
      });
      setAuthLoading(false);
    },
    [applySyncedState, country]
  );

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (data.session?.user) void loadProfile(data.session.user);
      else setAuthLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      if (event === 'SIGNED_OUT' || !session?.user) {
        syncedForRef.current = null;
        setUser(null);
        setAuthLoading(false);
        return;
      }
      if (syncedForRef.current !== session.user.id) {
        // Defer: calling the database inside the auth callback can
        // deadlock on the auth lock in some browsers.
        const authUser = session.user;
        window.setTimeout(() => void loadProfile(authUser), 0);
      }
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save personal lists to the account (debounced) so they follow the
  // student across devices, like CodeLearn progress does.
  useEffect(() => {
    if (!user || syncedForRef.current !== user.id) return;
    window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      const synced: SyncedState = {
        savedScholarshipIds,
        savedJobStatuses,
        gpaHistory,
        assignments,
        learningGoals: user.learningGoals,
        favouriteTools: user.favouriteTools,
        university: user.university,
        major: user.major,
        country,
        toolUsageCounts,
      };
      void supabase.auth.updateUser({ data: { react3d: synced } });
    }, 900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    user?.id,
    user?.learningGoals,
    user?.favouriteTools,
    user?.university,
    user?.major,
    savedScholarshipIds,
    savedJobStatuses,
    gpaHistory,
    assignments,
    country,
    toolUsageCounts,
  ]);

  // Community posts + announcement from the shared database.
  useEffect(() => {
    let alive = true;
    (async () => {
      const [{ data: qs }, { data: meta }] = await Promise.all([
        supabase
          .from('community_questions')
          .select('id,user_id,author_name,category,title,body,accepted_answer_id,created_at')
          .order('created_at', { ascending: false })
          .limit(100),
        Promise.resolve({ data: null as { value: string } | null }), // foreign site: shared BD announcement must not show here
      ]);
      if (!alive) return;
      const list = (qs || []) as Array<Record<string, string>>;
      let replyCounts: Record<string, number> = {};
      if (list.length) {
        const { data: ans } = await supabase
          .from('community_answers')
          .select('id,question_id,user_id,author_name,body,created_at')
          .in('question_id', list.map((q) => q.id))
          .order('created_at', { ascending: true })
          .limit(1000);
        const ansList = (ans || []) as Array<Record<string, string>>;
        for (const a of ansList) replyCounts[a.question_id] = (replyCounts[a.question_id] || 0) + 1;
        if (alive) setAnswers(ansList.map((a) => ({
          id: a.id, questionId: a.question_id, userId: a.user_id,
          author: a.author_name || 'Student', body: a.body,
          createdAt: (a.created_at || '').slice(0, 10),
        })));
        const { data: likes } = await supabase
          .from('community_likes')
          .select('user_id,target_type,target_id')
          .in('target_id', [...list.map((q) => q.id), ...ansList.map((a) => a.id)])
          .limit(5000);
        const counts: Record<string, number> = {};
        const mine: string[] = [];
        for (const l of (likes || []) as Array<Record<string, string>>) {
          const key = `${l.target_type}:${l.target_id}`;
          counts[key] = (counts[key] || 0) + 1;
          mine.push(`${l.user_id}:${key}`);
        }
        if (alive) { setLikeCounts(counts); setMyLikes(mine); }
      }
      if (!alive) return;
      setPosts(
        list.map((q) => ({
          id: q.id,
          userId: q.user_id,
          author: q.author_name || 'Student',
          group: q.category || 'Other',
          groupType: q.category || 'Other',
          title: q.title,
          content: q.body,
          createdAt: (q.created_at || '').slice(0, 10),
          replies: replyCounts[q.id] || 0,
          acceptedAnswerId: q.accepted_answer_id || null,
        }))
      );
      setPostsLoading(false);
      const annText = typeof meta?.value === 'string' ? meta.value.trim() : '';
      if (annText)
        setAnnouncements([
          {
            id: 'site-announcement',
            title: 'Announcement',
            message: annText,
            audience: 'All',
            createdAt: '',
          },
        ]);
    })().catch(() => alive && setPostsLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const friendlyAuthError = (message: string) => {
    if (/invalid login credentials/i.test(message))
      return 'Wrong email or password. If you created your account with Google, you may not have a password yet — log in with Google, then set a password from your account page, or use \'Forgot password?\' below.';
    if (/email not confirmed/i.test(message))
      return 'Email not confirmed yet — check your inbox/spam and click the confirmation link.';
    if (/already registered/i.test(message))
      return 'An account with this email already exists — log in instead.';
    if (/password/i.test(message) && /least|short|weak/i.test(message))
      return 'Password must be at least 10 characters with letters and numbers.';
    if (/rate limit|too many/i.test(message))
      return 'Too many attempts — please try again in a little while.';
    return message;
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return error ? friendlyAuthError(error.message) : null;
  };

  const signUp = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: name.trim(), full_name: name.trim() },
        emailRedirectTo: authRedirectUrl(),
      },
    });
    if (error) return friendlyAuthError(error.message);
    if (!data.session)
      return 'Account created — a confirmation link was sent to your email. Click it, then log in.';
    return null;
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${authRedirectUrl()}dashboard` },
    });
    return error ? friendlyAuthError(error.message) : null;
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${authRedirectUrl()}auth`,
    });
    return error
      ? friendlyAuthError(error.message)
      : 'If an account exists for that email, a password reset link has been sent.';
  };

  const setNewPassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return friendlyAuthError(error.message);
    setPasswordRecovery(false);
    return null;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    syncedForRef.current = null;
    setUser(null);
  };

  const updateProfile = (partial: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev;
      // Role and plan are decided by the database, never by the browser.
      const { role: _role, plan: _plan, id: _id, email: _email, ...safe } = partial;
      const next = { ...prev, ...safe };
      if (safe.name && safe.name !== prev.name)
        void supabase.from('profiles').update({ name: safe.name }).eq('id', prev.id);
      return next;
    });
  };

  const addScholarship = async (s: Scholarship) => {
    if (user?.role !== 'admin') return 'Only the Admin can add scholarships.';
    const { error } = await supabase.from('content_items').insert({
      category: 'scholarships',
      sort_order: 999,
      data: {
        title: s.title,
        org: s.provider,
        link: s.officialUrl,
        source: s.provider,
        deadline: s.deadline,
        desc: s.eligibilitySummary,
      },
    });
    if (error) return `Could not save to the database: ${error.message}`;
    setScholarships((prev) => [s, ...prev]);
    return null;
  };

  const toggleSaveScholarship = (id: string) =>
    setSavedScholarshipIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );

  const updateJobStatus = (id: string, status: JobOpportunity['status']) =>
    setSavedJobStatuses((prev) => ({ ...prev, [id]: status }));

  const addGpaRecord = (record: Omit<GpaRecord, 'id' | 'createdAt'>) =>
    setGpaHistory((prev) => [
      { ...record, id: `gpa-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
      ...prev,
    ]);

  const addAssignment = (task: Omit<AssignmentTask, 'id'>) =>
    setAssignments((prev) => [{ ...task, id: `task-${Date.now()}` }, ...prev]);

  const toggleAssignment = (id: string) =>
    setAssignments((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );

  const deleteAssignment = (id: string) =>
    setAssignments((prev) => prev.filter((t) => t.id !== id));

  const addPost: AppContextValue['addPost'] = async (post) => {
    if (!user) return 'Log in first to post.';
    const { data, error } = await supabase
      .from('community_questions')
      .insert({
        user_id: user.id,
        author_name: user.name,
        author_photo: user.photoUrl || null,
        category: post.group,
        title: post.title,
        body: post.content,
      })
      .select('id,user_id,author_name,category,title,body,created_at')
      .single();
    if (error) return `Could not save the post: ${error.message}`;
    setPosts((prev) => [
      {
        id: data.id,
        userId: data.user_id,
        author: data.author_name || user.name,
        group: data.category,
        groupType: data.category,
        title: data.title,
        content: data.body,
        createdAt: (data.created_at || '').slice(0, 10),
        replies: 0,
      },
      ...prev,
    ]);
    return null;
  };

  const reportPost = async (id: string, reason: string) => {
    if (!user) return 'Log in first to report.';
    const { error } = await supabase.from('community_reports').insert({
      user_id: user.id,
      target_type: 'question',
      target_id: id,
      reason,
    });
    if (error) return 'Already reported, or the report could not be sent.';
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, reported: true, reportReason: reason } : p))
    );
    return null;
  };

  const deletePost = async (id: string) => {
    const { error } = await supabase.from('community_questions').delete().eq('id', id);
    if (error) return `Could not delete: ${error.message}`;
    setPosts((prev) => prev.filter((p) => p.id !== id));
    return null;
  };

  const addAnswer = async (questionId: string, body: string) => {
    if (!user) return 'Log in first to answer.';
    const { data, error } = await supabase
      .from('community_answers')
      .insert({ question_id: questionId, user_id: user.id, author_name: user.name, author_photo: user.photoUrl || null, body })
      .select('id,question_id,user_id,author_name,body,created_at')
      .single();
    if (error) return `Could not save the answer: ${error.message}`;
    setAnswers((prev) => [...prev, {
      id: data.id, questionId: data.question_id, userId: data.user_id,
      author: data.author_name || user.name, body: data.body,
      createdAt: (data.created_at || '').slice(0, 10),
    }]);
    setPosts((prev) => prev.map((p) => p.id === questionId ? { ...p, replies: p.replies + 1 } : p));
    return null;
  };

  const deleteAnswer = async (id: string) => {
    const { error } = await supabase.from('community_answers').delete().eq('id', id);
    if (error) return `Could not delete: ${error.message}`;
    setAnswers((prev) => prev.filter((a) => a.id !== id));
    return null;
  };

  const toggleLike = async (targetType: 'question' | 'answer', targetId: string) => {
    if (!user) return 'Log in first to like.';
    const key = `${targetType}:${targetId}`;
    const mineKey = `${user.id}:${key}`;
    const liked = myLikes.includes(mineKey);
    setMyLikes((prev) => liked ? prev.filter((x) => x !== mineKey) : [...prev, mineKey]);
    setLikeCounts((prev) => ({ ...prev, [key]: Math.max(0, (prev[key] || 0) + (liked ? -1 : 1)) }));
    const { error } = liked
      ? await supabase.from('community_likes').delete()
          .eq('user_id', user.id).eq('target_type', targetType).eq('target_id', targetId)
      : await supabase.from('community_likes')
          .insert({ user_id: user.id, target_type: targetType, target_id: targetId });
    if (error) return 'Like could not be saved.';
    return null;
  };

  const markBestAnswer = async (questionId: string, answerId: string | null) => {
    const { error } = await supabase
      .from('community_questions')
      .update({ accepted_answer_id: answerId, updated_at: new Date().toISOString() })
      .eq('id', questionId);
    if (error) return `Could not mark best answer: ${error.message}`;
    setPosts((prev) => prev.map((p) => p.id === questionId ? { ...p, acceptedAnswerId: answerId } : p));
    return null;
  };

  const addAnnouncement = async (ann: Omit<Announcement, 'id' | 'createdAt'>) => {
    if (user?.role !== 'admin') return 'Only the Admin can publish announcements.';
    const text = ann.title ? `${ann.title} — ${ann.message}` : ann.message;
    const { error } = await supabase
      .from('site_meta')
      .upsert({ key: 'announcement', value: text }, { onConflict: 'key' });
    if (error) return `Could not save to the database: ${error.message}`;
    setAnnouncements([
      { ...ann, id: 'site-announcement', createdAt: new Date().toISOString().slice(0, 10) },
    ]);
    return null;
  };

  const trackToolUsage = (toolName: string) =>
    setToolUsageCounts((prev) => ({ ...prev, [toolName]: (prev[toolName] || 0) + 1 }));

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
        authLoading,
        signIn,
        signUp,
        signInWithGoogle,
        resetPassword,
        passwordRecovery,
        setNewPassword,
        logout,
        updateProfile,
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
    deleteAssignment,
        posts,
        postsLoading,
        addPost,
        reportPost,
        deletePost,
    answers,
    likeCounts,
    myLikes,
    addAnswer,
    deleteAnswer,
    toggleLike,
    markBestAnswer,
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
