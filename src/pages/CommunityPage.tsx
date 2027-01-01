import React, { useState } from 'react';
import { Flag, MessageSquare, ShieldAlert, Trash2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const CommunityPage: React.FC = () => {
  const { posts, postsLoading, addPost, reportPost, deletePost, user } = useApp();
  // 'অন্যান্য' is the shared database value from the main site; shown as 'Other'.
  const CATEGORIES = ['Undergraduate', 'Masters', 'PhD', 'Study Abroad', 'Jobs', 'Other'];
  const categoryLabel = (c: string) => (c === 'অন্যান্য' ? 'Other' : c);
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [title, setTitle] = useState('');
  const [group, setGroup] = useState('Undergraduate');
    const [content, setContent] = useState('');
  const [lastPostTime, setLastPostTime] = useState<number>(0);
  const [notice, setNotice] = useState('');

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastPostTime < 10000) {
      setNotice('Spam protection: Please wait 10 seconds before posting again.');
      return;
    }
    if (!title.trim() || !content.trim()) return;
    if (!user) {
      setNotice('Log in first to post.');
      return;
    }
    const err = await addPost({
      group,
      groupType: group,
      title: title.trim(),
      content: content.trim(),
    });
    if (err) {
      setNotice(err);
      return;
    }
    setLastPostTime(now);
    setTitle('');
    setContent('');
    setNotice('Post published — it will also appear in the main Student Tools community.');
  };

  const filtered = posts.filter((p) => groupFilter === 'ALL' || p.group === groupFilter);

  return (
    <PageTransition>
      <SEO
        title="Student Community"
        description="Join country-based, university, subject-based student groups and find study partners with moderation and spam protection."
        path="/community"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-horizon-text">Student Community</h1>
            <p className="mt-1 text-sm text-horizon-subtext">
              Country groups, university discussions, subject communities & study partners.
            </p>
          </div>
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="rounded-xl border border-horizon-border bg-horizon-surface px-3 py-2 text-xs text-horizon-text"
          >
            <option value="ALL">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{categoryLabel(c)}</option>
            ))}
          </select>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handlePublish}
            className="h-fit rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card"
          >
            <h2 className="font-display text-base font-bold text-horizon-text">
              Start a Discussion
            </h2>
            <div className="mt-4 space-y-3">
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{categoryLabel(c)}</option>
                ))}
              </select>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Question or discussion title"
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share helpful details..."
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              {user ? (
                <button
                  type="submit"
                  className="w-full rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Publish Post
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="block w-full rounded-xl bg-horizon-primary px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Log In to Post
                </Link>
              )}
              {notice && <p className="text-xs text-horizon-emerald">{notice}</p>}
            </div>
          </form>

          <div className="space-y-4 lg:col-span-2">
            {postsLoading && (
              <p className="text-xs text-horizon-subtext">Loading community posts…</p>
            )}
            {!postsLoading && filtered.length === 0 && (
              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 text-xs text-horizon-subtext shadow-card">
                No posts in this category yet. Log in and ask the first question.
              </div>
            )}
            {filtered.map((post) => (
              <div
                key={post.id}
                className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-horizon-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-horizon-primary">
                      <Users className="h-3 w-3" /> {categoryLabel(post.group)}
                    </span>
                    {post.reported && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-600">
                        <ShieldAlert className="h-3 w-3" /> Flagged for Review
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-horizon-subtext">{post.createdAt}</span>
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-horizon-text">
                  {post.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-horizon-subtext">
                  {post.content}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-horizon-border pt-3 text-xs text-horizon-subtext">
                  <span>
                    Posted by <strong className="text-horizon-text">{post.author}</strong> •{' '}
                    <MessageSquare className="inline h-3.5 w-3.5" /> {post.replies} replies
                  </span>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={async () => setNotice((await reportPost(post.id, 'User flagged for moderation')) || 'Report received. The team will review it.')}
                      className="inline-flex items-center gap-1 hover:text-amber-600"
                    >
                      <Flag className="h-3.5 w-3.5" /> Report
                    </button>
                    {(user?.role === 'admin' || user?.role === 'moderator' || (user && post.userId === user.id)) && (
                      <button
                        type="button"
                        onClick={async () => setNotice((await deletePost(post.id)) || 'Post deleted.')}
                        className="inline-flex items-center gap-1 text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
