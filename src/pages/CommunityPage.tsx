import React, { useState } from 'react';
import { Flag, MessageSquare, ShieldAlert, Trash2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CommunityPost } from '../types';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const CommunityPage: React.FC = () => {
  const { posts, addPost, reportPost, deletePost, user } = useApp();
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [title, setTitle] = useState('');
  const [group, setGroup] = useState('Bangladesh Students Global');
  const [groupType, setGroupType] = useState<CommunityPost['groupType']>('Country');
  const [content, setContent] = useState('');
  const [lastPostTime, setLastPostTime] = useState<number>(0);
  const [notice, setNotice] = useState('');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastPostTime < 10000) {
      setNotice('Spam protection: Please wait 10 seconds before posting again.');
      return;
    }
    if (!title.trim() || !content.trim()) return;
    addPost({
      author: user?.name || 'Student Member',
      group,
      groupType,
      title: title.trim(),
      content: content.trim(),
    });
    setLastPostTime(now);
    setTitle('');
    setContent('');
    setNotice('Post published to the community.');
  };

  const filtered = posts.filter((p) => groupFilter === 'ALL' || p.groupType === groupFilter);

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
            <option value="ALL">All Groups</option>
            <option value="Country">Country Groups</option>
            <option value="University">University Groups</option>
            <option value="Subject">Subject Communities</option>
            <option value="Study Partner">Find Study Partners</option>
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
                value={groupType}
                onChange={(e) => setGroupType(e.target.value as CommunityPost['groupType'])}
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              >
                <option value="Country">Country Group</option>
                <option value="University">University Group</option>
                <option value="Subject">Subject Community</option>
                <option value="Study Partner">Find Study Partner</option>
              </select>
              <input
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder="Group Name"
                className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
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
              <button
                type="submit"
                className="w-full rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Publish Post
              </button>
              {notice && <p className="text-xs text-horizon-emerald">{notice}</p>}
            </div>
          </form>

          <div className="space-y-4 lg:col-span-2">
            {filtered.map((post) => (
              <div
                key={post.id}
                className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-horizon-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-horizon-primary">
                      <Users className="h-3 w-3" /> {post.groupType}: {post.group}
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
                      onClick={() => reportPost(post.id, 'User flagged for moderation')}
                      className="inline-flex items-center gap-1 hover:text-amber-600"
                    >
                      <Flag className="h-3.5 w-3.5" /> Report
                    </button>
                    {(user?.role === 'admin' || user?.role === 'moderator') && (
                      <button
                        type="button"
                        onClick={() => deletePost(post.id)}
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
