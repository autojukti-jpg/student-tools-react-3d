import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, Bookmark, Briefcase, CalendarClock, CheckCircle2, Crown,
  Download, GraduationCap, Megaphone, Plus, Sparkles, Star, Target, Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUNTRIES } from '../data/platformData';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* Personal dashboard for international students: profile + plan,
   real saved scholarships/jobs, GPA history chart, assignment/exam
   deadlines, application tracker, learning goals, tool usage,
   announcements and data export. Everything shown is the user's own
   real data — no invented statistics. */

const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text';
const cardCls = 'rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card';
const labelCls = 'mb-1 block text-[11px] font-semibold uppercase tracking-wide text-horizon-subtext';

const TOOLS = [
  { id: 'calculators', label: '🧮 Calculators', to: '/calculators' },
  { id: 'scholarships', label: '🎓 Scholarships', to: '/scholarships' },
  { id: 'ai-study', label: '🤖 AI Study', to: '/ai-study' },
  { id: 'cv-builder', label: '📄 CV Builder', to: '/cv-builder' },
  { id: 'study-abroad', label: '✈️ Study Abroad', to: '/study-abroad' },
  { id: 'career', label: '💼 Career', to: '/career' },
  { id: 'books', label: '📚 Books', to: '/books' },
  { id: 'community', label: '💬 Community', to: '/community' },
];

export const DashboardPage: React.FC = () => {
  const {
    user, authLoading, country, setCountry, scholarships, savedScholarshipIds,
    toggleSaveScholarship, jobs, savedJobStatuses, updateJobStatus, gpaHistory,
    assignments, addAssignment, toggleAssignment, deleteAssignment, updateProfile,
    toggleFavouriteTool, toolUsageCounts, announcements,
  } = useApp();

  const [taskTitle, setTaskTitle] = useState('');
  const [taskCourse, setTaskCourse] = useState('');
  const [taskDate, setTaskDate] = useState('');
  const [taskType, setTaskType] = useState<'Assignment' | 'Exam' | 'Scholarship' | 'Project'>('Assignment');
  const [newGoal, setNewGoal] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [uni, setUni] = useState('');
  const [major, setMajor] = useState('');

  const savedScholarships = scholarships.filter((s) => savedScholarshipIds.includes(s.id));
  const savedJobs = jobs.filter((j) => savedScholarshipIds.includes(j.id) || savedJobStatuses[j.id]);
  const completed = assignments.filter((a) => a.completed).length;
  const upcoming = useMemo(
    () => [...assignments].filter((a) => !a.completed)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [assignments]);
  const overdue = upcoming.filter((a) => new Date(a.dueDate).getTime() < Date.now()).length;
  const latestGpa = gpaHistory[0];
  const goals = user?.learningGoals ?? [];
  const favourites = user?.favouriteTools ?? [];
  const usage = Object.entries(toolUsageCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxUsage = usage[0]?.[1] || 1;
  const pipeline = (['Saved', 'Applied', 'Interview', 'Offer'] as const)
    .map((st) => ({ st, n: Object.values(savedJobStatuses).filter((v) => v === st).length }));

  const profileChecks = [
    { label: 'Name', ok: !!user?.name },
    { label: 'University', ok: !!user?.university },
    { label: 'Major / Subject', ok: !!user?.major },
    { label: 'Learning goal', ok: goals.length > 0 },
    { label: 'Saved scholarship', ok: savedScholarships.length > 0 },
    { label: 'GPA record', ok: gpaHistory.length > 0 },
  ];
  const profilePct = Math.round(profileChecks.filter((c) => c.ok).length / profileChecks.length * 100);

  const nextActions: { text: string; to: string }[] = [];
  if (!user) nextActions.push({ text: 'Log in to sync everything to your account', to: '/auth' });
  if (overdue > 0) nextActions.push({ text: `${overdue} deadline${overdue > 1 ? 's are' : ' is'} overdue — finish or reschedule`, to: '/dashboard' });
  if (!savedScholarships.length) nextActions.push({ text: 'Save a scholarship that fits your degree', to: '/scholarships' });
  if (!gpaHistory.length) nextActions.push({ text: 'Calculate and save your GPA', to: '/calculators' });
  if (!goals.length && user) nextActions.push({ text: 'Add your first learning goal below', to: '/dashboard' });
  if (!user?.university && user) nextActions.push({ text: 'Add your university and major to your profile', to: '/dashboard' });

  const daysUntil = (d: string) => Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);
  const exportData = () => {
    const blob = new Blob([JSON.stringify({
      exportedAt: new Date().toISOString(),
      profile: user ? { name: user.name, email: user.email, plan: user.plan, university: user.university, major: user.major, country } : null,
      savedScholarships: savedScholarships.map((s) => s.title),
      savedJobs: savedJobs.map((j) => ({ title: j.title, status: savedJobStatuses[j.id] || 'Saved' })),
      gpaHistory, assignments, goals,
    }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'student-tools-my-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const stat = (label: string, value: string, sub: string, Icon: React.ElementType) => (
    <div className={cardCls}>
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wide text-horizon-subtext">{label}</p>
        <Icon className="h-4 w-4 text-violet-500" />
      </div>
      <p className="mt-1 font-display text-3xl font-extrabold text-horizon-text">{value}</p>
      <p className="mt-0.5 text-xs text-horizon-subtext">{sub}</p>
    </div>
  );

  return (
    <PageTransition>
      <SEO title="My Dashboard — Saved Scholarships, GPA, Deadlines"
        description="Your personal student dashboard: saved scholarships and jobs, GPA history, assignment and exam deadlines, application tracker and learning goals."
        path="/dashboard" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* profile header */}
        <div className="ai-gradient-bg overflow-hidden rounded-3xl p-6 text-white shadow-lg shadow-violet-500/30 sm:p-8">
          <div className="flex flex-wrap items-center gap-5">
            {user?.photoUrl
              ? <img src={user.photoUrl} alt="" className="h-20 w-20 rounded-3xl object-cover ring-4 ring-white/30" />
              : <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 font-display text-3xl font-extrabold ring-4 ring-white/30">
                  {(user?.name || 'G').slice(0, 1).toUpperCase()}
                </div>}
            <div className="min-w-[220px] flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/85">
                {authLoading ? 'Loading…' : user ? `${(user.plan || 'free').toUpperCase()} PLAN${user.role === 'admin' ? ' • ADMIN' : ''}` : 'GUEST'}
              </p>
              <h1 className="font-display text-3xl font-extrabold">
                {authLoading ? 'Loading…' : `Welcome, ${user?.name || 'Guest Student'}`}
              </h1>
              <p className="mt-1 text-sm text-white/85">
                {[user?.university, user?.major, COUNTRIES.find((c) => c.code === country)?.name].filter(Boolean).join(' • ')
                  || 'Your saved scholarships, GPA, deadlines and goals in one place.'}
              </p>
              {user && (
                <div className="mt-3 max-w-sm">
                  <div className="flex justify-between text-[11px] font-semibold text-white/85">
                    <span>Profile completeness</span><span>{profilePct}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/25">
                    <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${profilePct}%` }} />
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              {user ? (
                <button type="button" onClick={() => { setUni(user.university || ''); setMajor(user.major || ''); setEditingProfile((v) => !v); }}
                  className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-violet-700">
                  {editingProfile ? 'Close' : 'Edit Profile'}
                </button>
              ) : (
                <Link to="/auth" className="rounded-xl bg-white px-4 py-2 text-center text-xs font-bold text-violet-700">Log In / Sign Up</Link>
              )}
              <button type="button" onClick={exportData}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/40">
                <Download className="h-3.5 w-3.5" /> Export My Data
              </button>
            </div>
          </div>
          {editingProfile && user && (
            <div className="mt-5 grid gap-3 rounded-2xl bg-white/10 p-4 sm:grid-cols-4">
              <div><span className="mb-1 block text-[11px] font-semibold uppercase text-white/85">University</span>
                <input className={inputCls} value={uni} onChange={(e) => setUni(e.target.value)} placeholder="Your university" /></div>
              <div><span className="mb-1 block text-[11px] font-semibold uppercase text-white/85">Major / Subject</span>
                <input className={inputCls} value={major} onChange={(e) => setMajor(e.target.value)} placeholder="Computer Science" /></div>
              <div><span className="mb-1 block text-[11px] font-semibold uppercase text-white/85">Country</span>
                <select className={inputCls} value={country} onChange={(e) => setCountry(e.target.value as typeof country)}>
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select></div>
              <div className="flex items-end">
                <button type="button" onClick={() => { updateProfile({ university: uni, major }); setEditingProfile(false); }}
                  className="w-full rounded-xl bg-white px-4 py-2 text-xs font-bold text-violet-700">Save Profile</button>
              </div>
            </div>
          )}
        </div>

        {!authLoading && !user && (
          <div className="mt-4 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4 text-sm text-horizon-text">
            You are browsing as a guest — saved items live only in this browser.{' '}
            <Link to="/auth" className="font-bold text-violet-600 hover:underline">Log in</Link>{' '}
            to sync everything to your account and use it on any device.
          </div>
        )}

        {announcements.length > 0 && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card">
            <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-violet-500" />
            <div>
              <p className="text-sm font-bold text-horizon-text">{announcements[0].title}</p>
              <p className="text-xs text-horizon-subtext">{announcements[0].message}</p>
            </div>
          </div>
        )}

        {/* stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stat('Saved Scholarships', String(savedScholarships.length), 'Official portals you bookmarked', Bookmark)}
          {stat('Tracked Jobs', String(savedJobs.length), `${pipeline.find((p) => p.st === 'Applied')?.n || 0} applied • ${pipeline.find((p) => p.st === 'Interview')?.n || 0} interview`, Briefcase)}
          {stat('Latest GPA', latestGpa ? latestGpa.gpa.toFixed(2) : '—', latestGpa ? latestGpa.label : 'Calculate and save your GPA', GraduationCap)}
          {stat('Tasks Done', `${completed}/${assignments.length}`, overdue ? `⚠️ ${overdue} overdue` : upcoming.length ? `Next: ${upcoming[0].title}` : 'No upcoming deadlines', CheckCircle2)}
        </div>

        {nextActions.length > 0 && (
          <div className={`${cardCls} mt-6`}>
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
              <Sparkles className="h-5 w-5 text-violet-500" /> Next Best Actions
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {nextActions.slice(0, 4).map((a) => (
                <Link key={a.text} to={a.to}
                  className="flex items-center justify-between gap-2 rounded-xl bg-horizon-muted/60 px-4 py-3 text-xs font-semibold text-horizon-text hover:bg-horizon-muted">
                  {a.text} <ArrowRight className="h-4 w-4 shrink-0 text-violet-500" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
          {/* deadlines */}
          <div className={`${cardCls} lg:col-span-2`}>
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-horizon-text">
              <CalendarClock className="h-5 w-5 text-violet-500" /> Deadlines & Tasks
            </h2>
            <div className="mt-4 space-y-2">
              {assignments.length === 0 && (
                <p className="text-sm text-horizon-subtext">No tasks yet. Add your next assignment, exam or scholarship deadline below.</p>
              )}
              {[...assignments].sort((a, b) => Number(a.completed) - Number(b.completed)
                || new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map((t) => {
                const d = daysUntil(t.dueDate);
                return (
                  <div key={t.id} className="flex items-center gap-3 rounded-xl border border-horizon-border bg-horizon-bg px-4 py-3">
                    <button type="button" aria-label={t.completed ? 'Mark not done' : 'Mark done'} onClick={() => toggleAssignment(t.id)}>
                      <CheckCircle2 className={`h-5 w-5 ${t.completed ? 'text-emerald-500' : 'text-horizon-subtext'}`} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${t.completed ? 'text-horizon-subtext line-through' : 'text-horizon-text'}`}>{t.title}</p>
                      <p className="text-[11px] text-horizon-subtext">{t.type}{t.course ? ` • ${t.course}` : ''} • {t.dueDate}</p>
                    </div>
                    {!t.completed && (
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${d < 0 ? 'bg-red-500/10 text-red-600' : d <= 3 ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-horizon-muted text-horizon-subtext'}`}>
                        {d < 0 ? `${-d}d overdue` : d === 0 ? 'Today' : `${d}d left`}
                      </span>
                    )}
                    <button type="button" aria-label="Delete task" onClick={() => deleteAssignment(t.id)} className="shrink-0 text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid gap-2 border-t border-horizon-border pt-4 sm:grid-cols-5">
              <input className={`${inputCls} sm:col-span-2`} placeholder="Task title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
              <input className={inputCls} placeholder="Course" value={taskCourse} onChange={(e) => setTaskCourse(e.target.value)} />
              <input className={inputCls} type="date" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} aria-label="Due date" />
              <div className="flex gap-2">
                <select className={inputCls} value={taskType} onChange={(e) => setTaskType(e.target.value as typeof taskType)}>
                  <option>Assignment</option><option>Exam</option><option>Scholarship</option><option>Project</option>
                </select>
                <button type="button" aria-label="Add task"
                  onClick={() => {
                    if (!taskTitle.trim() || !taskDate) return;
                    addAssignment({ title: taskTitle.trim(), course: taskCourse.trim(), dueDate: taskDate, type: taskType, completed: false });
                    setTaskTitle(''); setTaskCourse('');
                  }}
                  className="shrink-0 rounded-xl bg-horizon-primary px-3 text-white"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
          </div>

          {/* GPA chart */}
          <div className={cardCls}>
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
              <Award className="h-5 w-5 text-violet-500" /> GPA History
            </h2>
            {gpaHistory.length === 0 ? (
              <p className="mt-3 text-sm text-horizon-subtext">
                No GPA records yet.{' '}
                <Link to="/calculators" className="font-bold text-violet-600 hover:underline">Calculate your GPA</Link> and save it.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {gpaHistory.slice(0, 6).map((g) => (
                  <div key={g.id}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="max-w-[70%] truncate text-horizon-subtext">{g.label}</span>
                      <strong className="text-horizon-text">{g.gpa.toFixed(2)}</strong>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-horizon-muted">
                      <div className="ai-gradient-bg h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, g.gpa / (g.system === 'INDIA_10' ? 10 : g.system === 'CANADA' ? 4.33 : g.system === 'BD_BOARD' ? 5 : 4) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-5 border-t border-horizon-border pt-4">
              <h3 className="font-display text-sm font-bold text-horizon-text">Application Pipeline</h3>
              <div className="mt-2 grid grid-cols-4 gap-2 text-center">
                {pipeline.map(({ st, n }) => (
                  <div key={st} className="rounded-xl bg-horizon-muted/60 px-1 py-2.5">
                    <p className="font-display text-lg font-extrabold text-horizon-text">{n}</p>
                    <p className="text-[10px] font-semibold uppercase text-horizon-subtext">{st}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
          {/* saved */}
          <div className={`${cardCls} lg:col-span-2`}>
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-horizon-text">
                <Bookmark className="h-5 w-5 text-violet-500" /> Saved Scholarships & Jobs
              </h2>
              <Link to="/scholarships" className="text-xs font-bold text-violet-600 hover:underline">Browse all →</Link>
            </div>
            {savedScholarships.length + savedJobs.length === 0 ? (
              <p className="mt-3 text-sm text-horizon-subtext">
                Nothing saved yet. Bookmark a scholarship or job portal and it will appear here.
              </p>
            ) : (
              <div className="mt-4 space-y-2">
                {savedScholarships.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 rounded-xl border border-horizon-border bg-horizon-bg px-4 py-3">
                    <GraduationCap className="h-5 w-5 shrink-0 text-violet-500" />
                    <div className="min-w-0 flex-1">
                      <a href={s.officialUrl} target="_blank" rel="noopener noreferrer"
                        className="block truncate text-sm font-semibold text-horizon-text hover:text-violet-600">{s.title}</a>
                      <p className="text-[11px] text-horizon-subtext">{s.fundingType} • {s.degreeLevel} • {s.deadline}</p>
                    </div>
                    <button type="button" aria-label="Remove saved" onClick={() => toggleSaveScholarship(s.id)} className="shrink-0 text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {savedJobs.map((j) => (
                  <div key={j.id} className="flex items-center gap-3 rounded-xl border border-horizon-border bg-horizon-bg px-4 py-3">
                    <Briefcase className="h-5 w-5 shrink-0 text-violet-500" />
                    <div className="min-w-0 flex-1">
                      <a href={j.officialUrl} target="_blank" rel="noopener noreferrer"
                        className="block truncate text-sm font-semibold text-horizon-text hover:text-violet-600">{j.title}</a>
                      <p className="text-[11px] text-horizon-subtext">{j.organization} • {j.type}</p>
                    </div>
                    <select className="shrink-0 rounded-lg border border-horizon-border bg-horizon-surface px-2 py-1.5 text-[11px] font-semibold text-horizon-text"
                      value={savedJobStatuses[j.id] || 'Saved'}
                      onChange={(e) => updateJobStatus(j.id, e.target.value as 'Saved' | 'Applied' | 'Interview' | 'Offer')}
                      aria-label="Application status">
                      <option>Saved</option><option>Applied</option><option>Interview</option><option>Offer</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* goals + tools */}
          <div className="space-y-6">
            <div className={cardCls}>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <Target className="h-5 w-5 text-violet-500" /> Learning Goals
              </h2>
              {goals.length === 0 && <p className="mt-2 text-xs text-horizon-subtext">No goals yet — add one, e.g. "IELTS 7.5 by June".</p>}
              <ul className="mt-3 space-y-2">
                {goals.map((g) => (
                  <li key={g} className="flex items-center gap-2 rounded-xl bg-horizon-muted/60 px-3 py-2.5 text-xs font-semibold text-horizon-text">
                    <Target className="h-3.5 w-3.5 shrink-0 text-violet-500" />
                    <span className="flex-1">{g}</span>
                    {user && (
                      <button type="button" aria-label="Remove goal"
                        onClick={() => updateProfile({ learningGoals: goals.filter((x) => x !== g) })} className="text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {user ? (
                <div className="mt-3 flex gap-2">
                  <input className={inputCls} placeholder="Add a learning goal…" value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newGoal.trim()) {
                        updateProfile({ learningGoals: [...goals, newGoal.trim()] }); setNewGoal('');
                      }
                    }} />
                  <button type="button" aria-label="Add goal"
                    onClick={() => { if (newGoal.trim()) { updateProfile({ learningGoals: [...goals, newGoal.trim()] }); setNewGoal(''); } }}
                    className="shrink-0 rounded-xl bg-horizon-primary px-3 text-white"><Plus className="h-4 w-4" /></button>
                </div>
              ) : (
                <p className="mt-3 text-xs text-horizon-subtext"><Link to="/auth" className="font-bold text-violet-600 hover:underline">Log in</Link> to save goals.</p>
              )}
            </div>

            <div className={cardCls}>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <Star className="h-5 w-5 text-violet-500" /> Your Tools
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {TOOLS.map((t) => (
                  <div key={t.id} className="flex items-center gap-1 rounded-xl bg-horizon-muted/60 px-2 py-1">
                    <Link to={t.to} className="flex-1 truncate px-1 py-1.5 text-xs font-semibold text-horizon-text hover:text-violet-600">{t.label}</Link>
                    <button type="button" aria-label={`Favourite ${t.label}`} onClick={() => toggleFavouriteTool(t.id)}>
                      <Star className={`h-3.5 w-3.5 ${favourites.includes(t.id) ? 'fill-amber-400 text-amber-400' : 'text-horizon-subtext'}`} />
                    </button>
                  </div>
                ))}
              </div>
              {usage.length > 0 && (
                <div className="mt-4 border-t border-horizon-border pt-3">
                  <p className={labelCls}>Most used by you</p>
                  <div className="space-y-2">
                    {usage.map(([name, n]) => (
                      <div key={name}>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-horizon-subtext">{name}</span>
                          <strong className="text-horizon-text">{n}×</strong>
                        </div>
                        <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-horizon-muted">
                          <div className="ai-gradient-bg h-full rounded-full" style={{ width: `${n / maxUsage * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="ai-gradient-bg rounded-2xl p-5 text-white shadow-lg shadow-violet-500/30">
              <p className="inline-flex items-center gap-2 font-display text-base font-bold">
                <Crown className="h-5 w-5" /> {user?.plan === 'premium' ? 'Premium Active' : 'AI Study Assistant'}
              </p>
              <p className="mt-1 text-xs text-white/85">
                {user?.plan === 'premium'
                  ? 'Your Premium plan is active — AI Study is unlocked for you.'
                  : 'AI Study is a Premium feature. Payment is not live yet, so there is nothing to buy right now.'}
              </p>
              <Link to="/ai-study" className="mt-3 inline-block rounded-xl bg-white px-4 py-2 text-xs font-bold text-violet-700">
                Open AI Study
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
