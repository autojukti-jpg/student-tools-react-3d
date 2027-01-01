import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Plus, Star, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';
import { PageContainer, PageHeader, StatCard } from '../components/ui';

export const DashboardPage: React.FC = () => {
  const {
    user,
    country,
    scholarships,
    savedScholarshipIds,
    jobs,
    savedJobStatuses,
    gpaHistory,
    assignments,
    addAssignment,
    toggleAssignment,
    updateProfile,
    toggleFavouriteTool,
    authLoading,
  } = useApp();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCourse, setNewTaskCourse] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('2027-01-20');
  const [newGoal, setNewGoal] = useState('');

  const savedScholarships = scholarships.filter((s) => savedScholarshipIds.includes(s.id));
  const trackedJobs = jobs.filter((j) => Boolean(savedJobStatuses[j.id]));
  const completedCount = assignments.filter((a) => a.completed).length;

  const daysUntil = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <PageTransition>
      <SEO
        title="My Personalized Dashboard"
        description="Track saved scholarships, job applications, GPA history, upcoming assignment and exam deadlines, and personal learning goals."
        path="/dashboard"
      />

      <PageContainer>
        <PageHeader
          badge={`${country} • ${(user?.plan || 'free').toUpperCase()} PLAN`}
          title={authLoading ? 'Loading…' : `Welcome, ${user?.name || 'Guest Student'}`}
          description={user?.university || 'Personalize your academic profile, deadlines, and saved opportunities.'}
          actions={
            <Link
              to="/auth"
              className="rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-text hover:border-horizon-primary"
            >
              Edit Profile & Plan
            </Link>
          }
        />

        {!authLoading && !user && (
          <div className="mb-4 rounded-2xl border border-horizon-primary/40 bg-horizon-primary/10 p-4 text-xs text-horizon-text">
            You are browsing as a guest — saved scholarships, GPA records and
            assignments live only in this browser.{' '}
            <Link to="/auth" className="font-semibold text-horizon-primary hover:underline">
              Log in
            </Link>{' '}
            to save everything to your account and use it on any device.
          </div>
        )}

        {/* Real Metrics Summary */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Saved Scholarships" value={savedScholarships.length} tone="primary" />
          <StatCard label="Tracked Applications" value={trackedJobs.length} tone="accent" />
          <StatCard
            label="Assignments Completed"
            value={`${completedCount} / ${assignments.length}`}
          />
          <StatCard label="Saved GPA Records" value={gpaHistory.length} tone="primary" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Assignment & Exam Countdown */}
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-horizon-text">
                <Calendar className="h-5 w-5 text-horizon-primary" /> Assignment & Exam Countdown
              </h2>
            </div>

            <div className="mt-4 space-y-2.5">
              {assignments.map((task) => {
                const days = daysUntil(task.dueDate);
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between rounded-xl border border-horizon-border bg-horizon-bg px-4 py-3 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => toggleAssignment(task.id)}
                      className="flex items-center gap-2.5 text-left"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          task.completed ? 'text-horizon-emerald' : 'text-horizon-subtext'
                        }`}
                      />
                      <div>
                        <p
                          className={`font-semibold ${
                            task.completed
                              ? 'line-through text-horizon-subtext'
                              : 'text-horizon-text'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[11px] text-horizon-subtext">
                          {task.course} • {task.type} • Due {task.dueDate}
                        </p>
                      </div>
                    </button>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        days <= 5 ? 'bg-amber-500/15 text-amber-600' : 'bg-horizon-muted text-horizon-text'
                      }`}
                    >
                      {days >= 0 ? `${days}d left` : 'Past due'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Assignment / Exam title"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text sm:col-span-2"
              />
              <input
                type="text"
                placeholder="Course"
                value={newTaskCourse}
                onChange={(e) => setNewTaskCourse(e.target.value)}
                className="rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <div className="flex gap-1">
                <input
                  type="date"
                  value={newTaskDate}
                  onChange={(e) => setNewTaskDate(e.target.value)}
                  className="w-full rounded-lg border border-horizon-border bg-horizon-bg px-2 py-2 text-xs text-horizon-text"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newTaskTitle.trim()) return;
                    addAssignment({
                      title: newTaskTitle.trim(),
                      course: newTaskCourse.trim() || 'General',
                      dueDate: newTaskDate,
                      type: 'Assignment',
                      completed: false,
                    });
                    setNewTaskTitle('');
                    setNewTaskCourse('');
                  }}
                  className="rounded-lg bg-horizon-primary px-3 text-white"
                  aria-label="Add Assignment"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Learning Goals & Favourite Tools */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <Target className="h-4 w-4 text-horizon-emerald" /> Personal Learning Goals
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-horizon-text">
                {(user?.learningGoals || []).map((g, i) => (
                  <li key={i} className="rounded-lg bg-horizon-muted px-3 py-2">
                    {g}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Add a learning goal..."
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  className="flex-1 rounded-lg border border-horizon-border bg-horizon-bg px-3 py-1.5 text-xs text-horizon-text"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newGoal.trim() || !user) return;
                    updateProfile({ learningGoals: [...user.learningGoals, newGoal.trim()] });
                    setNewGoal('');
                  }}
                  className="rounded-lg bg-horizon-emerald px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <Star className="h-4 w-4 text-amber-500" /> Favourite Tools
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { id: 'calculators', label: 'Calculators', to: '/calculators' },
                  { id: 'scholarships', label: 'Scholarships', to: '/scholarships' },
                  { id: 'ai-study', label: 'AI Study', to: '/ai-study' },
                  { id: 'cv-builder', label: 'CV Builder', to: '/cv-builder' },
                ].map((tool) => {
                  const active = user?.favouriteTools.includes(tool.id);
                  return (
                    <div key={tool.id} className="flex items-center gap-1">
                      <Link
                        to={tool.to}
                        className="rounded-lg bg-horizon-muted px-2.5 py-1.5 text-xs font-medium text-horizon-text hover:text-horizon-primary"
                      >
                        {tool.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleFavouriteTool(tool.id)}
                        className={`text-xs ${active ? 'text-amber-500' : 'text-horizon-subtext'}`}
                        title="Pin/Unpin"
                      >
                        ★
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Saved Scholarships & GPA History */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-horizon-text">
              Saved Scholarships
            </h2>
            {savedScholarships.length === 0 ? (
              <p className="mt-3 text-xs text-horizon-subtext">
                No saved scholarships yet. Visit the Scholarship Finder to bookmark opportunities.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {savedScholarships.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-horizon-muted px-3 py-2.5"
                  >
                    <div>
                      <p className="font-semibold text-horizon-text">{s.title}</p>
                      <p className="text-horizon-subtext">
                        {s.country} • {s.deadline}
                      </p>
                    </div>
                    <a
                      href={s.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-horizon-primary hover:underline"
                    >
                      Portal →
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-horizon-text">GPA History</h2>
            {gpaHistory.length === 0 ? (
              <p className="mt-3 text-xs text-horizon-subtext">
                No saved GPA records yet. Calculate and save a GPA in Calculators.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {gpaHistory.map((g) => (
                  <li
                    key={g.id}
                    className="flex items-center justify-between rounded-xl bg-horizon-muted px-3 py-2.5"
                  >
                    <span className="font-medium text-horizon-text">
                      {g.label} ({g.createdAt})
                    </span>
                    <span className="font-mono font-bold text-horizon-emerald">{g.gpa}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </PageContainer>
    </PageTransition>
  );
};
