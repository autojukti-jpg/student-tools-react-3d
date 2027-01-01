import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const AdminPage: React.FC = () => {
  const {
    user,
    scholarships,
    addScholarship,
    jobs,
    posts,
    deletePost,
    announcements,
    addAnnouncement,
    toolUsageCounts,
  } = useApp();

  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [schTitle, setSchTitle] = useState('');
  const [schProvider, setSchProvider] = useState('');
  const [schUrl, setSchUrl] = useState('');

  if (user?.role !== 'admin') {
    return (
      <PageTransition>
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-horizon-primary" />
          <h1 className="mt-3 font-display text-2xl font-bold text-horizon-text">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-horizon-subtext">
            Switch your role to <strong>Admin</strong> on the Account page to inspect the Admin Dashboard.
          </p>
          <Link
            to="/auth"
            className="mt-5 inline-block rounded-xl bg-horizon-primary px-5 py-2.5 text-xs font-semibold text-white"
          >
            Go to Account & Role Switcher
          </Link>
        </div>
      </PageTransition>
    );
  }

  const reportedPosts = posts.filter((p) => p.reported);

  return (
    <PageTransition>
      <SEO
        title="Admin Dashboard"
        description="Manage scholarships, community moderation, announcements, and inspect real platform analytics."
        path="/admin"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-horizon-text">
          Admin Management & Analytics
        </h1>
        <p className="mt-1 text-sm text-horizon-subtext">
          Displays live application state only — zero fabricated user or traffic statistics.
        </p>

        {/* Real State Metrics */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
            <p className="text-xs text-horizon-subtext">Active Scholarships in DB</p>
            <p className="mt-1 font-mono text-2xl font-bold text-horizon-primary">
              {scholarships.length}
            </p>
          </div>
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
            <p className="text-xs text-horizon-subtext">Career Portals Listed</p>
            <p className="mt-1 font-mono text-2xl font-bold text-horizon-emerald">{jobs.length}</p>
          </div>
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
            <p className="text-xs text-horizon-subtext">Community Posts (Flagged)</p>
            <p className="mt-1 font-mono text-2xl font-bold text-amber-600">
              {posts.length} ({reportedPosts.length})
            </p>
          </div>
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
            <p className="text-xs text-horizon-subtext">Active Announcements</p>
            <p className="mt-1 font-mono text-2xl font-bold text-horizon-indigo">
              {announcements.length}
            </p>
          </div>
        </div>

        {/* Real Tool Usage Events */}
        <div className="mt-6 rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-horizon-text">
            Recorded Tool Usage (Current Session / Local State)
          </h2>
          {Object.keys(toolUsageCounts).length === 0 ? (
            <p className="mt-2 text-xs text-horizon-subtext">
              No tool usage events recorded yet. Use Calculators, Scholarships, AI Study, or CV Builder to record real events.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-3">
              {Object.entries(toolUsageCounts).map(([tool, count]) => (
                <div
                  key={tool}
                  className="rounded-xl bg-horizon-muted px-3 py-2 text-xs font-medium text-horizon-text"
                >
                  {tool}: <strong className="font-mono text-horizon-primary">{count}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Publish Announcement */}
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-horizon-text">
              <Megaphone className="h-4 w-4 text-horizon-primary" /> Publish Announcement
            </h2>
            <div className="mt-3 space-y-2.5">
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement Title"
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <textarea
                rows={3}
                value={annMsg}
                onChange={(e) => setAnnMsg(e.target.value)}
                placeholder="Announcement Message"
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg p-3 text-xs text-horizon-text"
              />
              <button
                type="button"
                onClick={() => {
                  if (!annTitle.trim() || !annMsg.trim()) return;
                  addAnnouncement({
                    title: annTitle.trim(),
                    message: annMsg.trim(),
                    audience: 'All',
                  });
                  setAnnTitle('');
                  setAnnMsg('');
                }}
                className="rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white"
              >
                Publish
              </button>
            </div>
          </div>

          {/* Add Verified Scholarship */}
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-horizon-text">
              Add Verified Scholarship
            </h2>
            <div className="mt-3 space-y-2.5">
              <input
                type="text"
                value={schTitle}
                onChange={(e) => setSchTitle(e.target.value)}
                placeholder="Scholarship Title"
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <input
                type="text"
                value={schProvider}
                onChange={(e) => setSchProvider(e.target.value)}
                placeholder="Official Provider"
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <input
                type="url"
                value={schUrl}
                onChange={(e) => setSchUrl(e.target.value)}
                placeholder="https://official-portal.edu"
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <button
                type="button"
                onClick={() => {
                  if (!schTitle.trim() || !schUrl.trim()) return;
                  addScholarship({
                    id: `sch-${Date.now()}`,
                    title: schTitle.trim(),
                    provider: schProvider.trim() || 'Official Institution',
                    country: 'GLOBAL',
                    degreeLevel: 'Masters',
                    fundingType: 'Fully Funded',
                    subjects: ['All Subjects'],
                    deadline: 'Check Official Portal',
                    eligibilitySummary: 'Verified by Admin',
                    minGpa: 3.0,
                    officialUrl: schUrl.trim(),
                  });
                  setSchTitle('');
                  setSchProvider('');
                  setSchUrl('');
                }}
                className="rounded-xl bg-horizon-emerald px-4 py-2 text-xs font-semibold text-white"
              >
                Add Scholarship
              </button>
            </div>
          </div>
        </div>

        {/* Moderation Queue */}
        <div className="mt-6 rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-horizon-text">
            Community Moderation Queue
          </h2>
          {reportedPosts.length === 0 ? (
            <p className="mt-2 text-xs text-horizon-subtext">No flagged posts in queue.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {reportedPosts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl bg-horizon-muted p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-horizon-text">{p.title}</p>
                    <p className="text-horizon-subtext">Reason: {p.reportReason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePost(p.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 font-semibold text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};
