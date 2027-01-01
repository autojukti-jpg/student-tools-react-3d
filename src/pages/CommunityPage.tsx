import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck, Flag, Heart, MessageSquare, Plus, Search, Send, ShieldCheck, Trash2, Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* International student community Q&A on the shared database.
   Only international categories show on this site. Real posts only —
   no seeded/demo content. Emails are never shown. */

const CATEGORIES = ['Undergraduate', 'Masters', 'PhD', 'Study Abroad', 'IELTS', 'Scholarships', 'Jobs', 'Other'];
const cardCls = 'rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card';
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text';

export const CommunityPage: React.FC = () => {
  const {
    posts, postsLoading, addPost, reportPost, deletePost, user,
    answers, likeCounts, myLikes, addAnswer, deleteAnswer, toggleLike, markBestAnswer, trackToolUsage,
  } = useApp();
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'new' | 'answers' | 'unanswered'>('new');
  const [showAsk, setShowAsk] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Study Abroad');
  const [openId, setOpenId] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const intlPosts = useMemo(() => posts.filter((p) => CATEGORIES.includes(p.group)), [posts]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = intlPosts.filter((p) =>
      (filter === 'ALL' || p.group === filter)
      && (!q || `${p.title} ${p.content} ${p.author}`.toLowerCase().includes(q)));
    if (sort === 'answers') list = [...list].sort((a, b) => b.replies - a.replies);
    if (sort === 'unanswered') list = list.filter((p) => p.replies === 0);
    return list;
  }, [intlPosts, filter, search, sort]);

  const topHelpers = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of answers) counts[a.author] = (counts[a.author] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [answers]);

  const liked = (type: 'question' | 'answer', id: string) => !!user && myLikes.includes(`${user.id}:${type}:${id}`);
  const likeBtn = (type: 'question' | 'answer', id: string) => (
    <button type="button" aria-label="Like"
      onClick={async () => { const e = await toggleLike(type, id); if (e) setNotice(e); }}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${liked(type, id) ? 'bg-red-500/10 text-red-600' : 'bg-horizon-muted text-horizon-subtext'}`}>
      <Heart className={`h-3.5 w-3.5 ${liked(type, id) ? 'fill-red-500 text-red-500' : ''}`} />
      {likeCounts[`${type}:${id}`] || 0}
    </button>
  );

  const submitAsk = async () => {
    if (!title.trim() || busy) return;
    setBusy(true);
    const err = await addPost({ group: category, groupType: category, title: title.trim(), content: body.trim() });
    setBusy(false);
    if (err) { setNotice(err); return; }
    setTitle(''); setBody(''); setShowAsk(false); setFilter('ALL');
    setNotice('Your question is live. Other students can now answer it.');
    trackToolUsage('Community Ask');
  };

  const submitAnswer = async (questionId: string) => {
    if (!answerText.trim() || busy) return;
    setBusy(true);
    const err = await addAnswer(questionId, answerText.trim());
    setBusy(false);
    if (err) { setNotice(err); return; }
    setAnswerText('');
    trackToolUsage('Community Answer');
  };

  return (
    <PageTransition>
      <SEO title="Student Community — Ask, Answer, Help Each Other"
        description="International student community: ask questions about study abroad, IELTS, scholarships, degrees and jobs, answer others, and mark the best answer."
        path="/community" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-horizon-text">Student <span className="ai-gradient-text">Community</span></h1>
            <p className="mt-1 text-sm text-horizon-subtext">Ask questions, answer others, learn together — students worldwide.</p>
          </div>
          {user ? (
            <button type="button" onClick={() => setShowAsk((v) => !v)}
              className="ai-gradient-bg inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-500/30">
              <Plus className="h-4 w-4" /> Ask a Question
            </button>
          ) : (
            <Link to="/auth" className="ai-gradient-bg rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-500/30">
              Log in to Ask
            </Link>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">💬 {intlPosts.length} questions</span>
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">✅ {intlPosts.filter((p) => p.acceptedAnswerId).length} solved</span>
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">🙋 {intlPosts.filter((p) => p.replies === 0).length} waiting for an answer</span>
        </div>
        {notice && <p className="mt-3 rounded-xl bg-violet-500/10 p-3 text-xs font-semibold text-violet-700 dark:text-violet-300">{notice}</p>}

        {showAsk && user && (
          <div className={`${cardCls} mt-5`}>
            <h2 className="font-display text-base font-bold text-horizon-text">Ask the community</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input className={`${inputCls} sm:col-span-2`} placeholder="Your question title…" value={title} onChange={(e) => setTitle(e.target.value)} />
              <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <textarea rows={4} className={`${inputCls} mt-3`} placeholder="Give details so others can help you better…"
              value={body} onChange={(e) => setBody(e.target.value)} />
            <button type="button" disabled={busy || !title.trim()} onClick={submitAsk}
              className="ai-gradient-bg mt-3 inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
              <Send className="h-4 w-4" /> {busy ? 'Posting…' : 'Post Question'}
            </button>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {['ALL', ...CATEGORIES].map((c) => (
            <button key={c} type="button" onClick={() => setFilter(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${filter === c ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext shadow-card hover:text-horizon-text'}`}>
              {c === 'ALL' ? 'All' : c}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-horizon-subtext" />
            <input className={`${inputCls} pl-10`} placeholder="Search questions…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="new">Newest first</option>
            <option value="answers">Most answers</option>
            <option value="unanswered">Unanswered only</option>
          </select>
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {postsLoading && <p className="text-sm text-horizon-subtext">Loading community posts…</p>}
            {!postsLoading && visible.length === 0 && (
              <div className="rounded-2xl border border-dashed border-horizon-border bg-horizon-surface p-8 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-violet-400" />
                <p className="mt-2 text-sm text-horizon-subtext">
                  No questions here yet. {user ? 'Ask the first question!' : 'Log in and ask the first question.'}
                </p>
              </div>
            )}
            {visible.map((post) => {
              const postAnswers = answers.filter((a) => a.questionId === post.id)
                .sort((a, b) => Number(b.id === post.acceptedAnswerId) - Number(a.id === post.acceptedAnswerId));
              const open = openId === post.id;
              return (
                <article key={post.id} className={cardCls}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">{post.group}</span>
                    {post.acceptedAnswerId && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <BadgeCheck className="h-3 w-3" /> Solved
                      </span>
                    )}
                    <span className="text-[11px] text-horizon-subtext">{post.author} • {post.createdAt}</span>
                  </div>
                  <button type="button" className="mt-2 block text-left" onClick={() => setOpenId(open ? '' : post.id)}>
                    <h2 className="font-display text-base font-bold leading-snug text-horizon-text hover:text-violet-600">{post.title}</h2>
                  </button>
                  {post.content && <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-horizon-subtext">{post.content}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {likeBtn('question', post.id)}
                    <button type="button" onClick={() => setOpenId(open ? '' : post.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-horizon-muted px-2.5 py-1 text-[11px] font-bold text-horizon-subtext">
                      <MessageSquare className="h-3.5 w-3.5" /> {post.replies} answers {open ? '▲' : '▼'}
                    </button>
                    {user && (
                      <button type="button" aria-label="Report post"
                        onClick={async () => setNotice((await reportPost(post.id, 'User flagged for moderation')) || 'Report received. The team will review it.')}
                        className="inline-flex items-center gap-1 rounded-full bg-horizon-muted px-2.5 py-1 text-[11px] font-bold text-horizon-subtext">
                        <Flag className="h-3.5 w-3.5" /> Report
                      </button>
                    )}
                    {user && post.userId === user.id && (
                      <button type="button" aria-label="Delete post"
                        onClick={async () => setNotice((await deletePost(post.id)) || 'Post deleted.')}
                        className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-[11px] font-bold text-red-600">
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    )}
                  </div>

                  {open && (
                    <div className="mt-4 space-y-3 border-t border-horizon-border pt-4">
                      {postAnswers.length === 0 && <p className="text-xs text-horizon-subtext">No answers yet — be the first to help.</p>}
                      {postAnswers.map((a) => (
                        <div key={a.id} className={`rounded-2xl p-4 ${a.id === post.acceptedAnswerId ? 'border border-emerald-500/40 bg-emerald-500/5' : 'bg-horizon-muted/60'}`}>
                          <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-horizon-subtext">
                            {a.author} • {a.createdAt}
                            {a.id === post.acceptedAnswerId && (
                              <span className="inline-flex items-center gap-1 font-bold text-emerald-600"><BadgeCheck className="h-3.5 w-3.5" /> Best Answer</span>
                            )}
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-horizon-text">{a.body}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {likeBtn('answer', a.id)}
                            {user && post.userId === user.id && (
                              <button type="button"
                                onClick={async () => setNotice((await markBestAnswer(post.id, a.id === post.acceptedAnswerId ? null : a.id)) || 'Best answer updated.')}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                <BadgeCheck className="h-3.5 w-3.5" /> {a.id === post.acceptedAnswerId ? 'Unmark Best' : 'Mark Best Answer'}
                              </button>
                            )}
                            {user && a.userId === user.id && (
                              <button type="button" aria-label="Delete answer"
                                onClick={async () => setNotice((await deleteAnswer(a.id)) || 'Answer deleted.')}
                                className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-[11px] font-bold text-red-600">
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      {user ? (
                        <div className="flex gap-2">
                          <input className={inputCls} placeholder="Write your answer…" value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') void submitAnswer(post.id); }} />
                          <button type="button" disabled={busy || !answerText.trim()} onClick={() => submitAnswer(post.id)}
                            className="ai-gradient-bg shrink-0 rounded-xl px-4 text-sm font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
                            Answer
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-horizon-subtext"><Link to="/auth" className="font-bold text-violet-600 hover:underline">Log in</Link> to answer.</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div className="space-y-6">
            <div className={cardCls}>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <Trophy className="h-5 w-5 text-amber-500" /> Top Helpers
              </h2>
              {topHelpers.length === 0
                ? <p className="mt-2 text-xs text-horizon-subtext">Answer questions and your name will appear here.</p>
                : <ol className="mt-3 space-y-2">
                    {topHelpers.map(([name, n], i) => (
                      <li key={name} className="flex items-center justify-between rounded-xl bg-horizon-muted/60 px-3 py-2.5 text-xs font-semibold text-horizon-text">
                        <span>{['🥇', '🥈', '🥉', '⭐', '⭐'][i]} {name}</span><span>{n} answers</span>
                      </li>
                    ))}
                  </ol>}
            </div>
            <div className={cardCls}>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <ShieldCheck className="h-5 w-5 text-violet-500" /> Community Rules
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-horizon-subtext">
                <li>Be kind. Help, don't mock.</li>
                <li>No spam, ads or money requests. Never pay anyone for admission or a scholarship.</li>
                <li>Share real experience; say clearly if you are unsure.</li>
                <li>Report bad posts — the team reviews them.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
