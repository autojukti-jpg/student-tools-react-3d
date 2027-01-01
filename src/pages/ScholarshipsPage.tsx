import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark, BookmarkCheck, CalendarClock, CheckCircle2, Copy, ExternalLink,
  Flag, GraduationCap, Briefcase, Globe2, Search, ShieldAlert, ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { VERIFIED_SCHOLARSHIPS } from '../data/platformData';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* Scholarships + Jobs, connected to the same live database as the main
   Student Tools site (content_items: jobs / remoteJobs / scholarships /
   foreignScholarships, updated weekly). Rules from the owner:
   - Expired listings disappear automatically (deadline passed = hidden).
   - "Verified" only when the source is clearly official; otherwise
     "Verification Pending". Never invent listings or verification.
   - Apply links go to the official source only. Student Tools is not
     the employer/agency and charges nothing. */

interface Fact { k: string; v: string }
interface ItemLink { href: string; text: string }
interface Listing {
  deadline?: string | null;
  org?: string;
  title?: string;
  name?: string;
  place?: string;
  go?: string;
  url?: string;
  unverified?: string | null;
  desc?: string | { html: string } | null;
  facts?: Fact[];
  stepsTitle?: string | null;
  steps?: string[] | null;
  links?: ItemLink[];
  bookmark?: { id: string; title: string; meta: string; url: string } | null;
  source?: string | null;
}

type Tab = 'scholarships' | 'jobs' | 'remote' | 'saved';
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text';

const titleOf = (j: Listing) => j.title || j.name || j.bookmark?.title || 'Untitled';
const idOf = (j: Listing) => j.bookmark?.id || titleOf(j);
const isExpired = (j: Listing) => !!j.deadline && new Date(j.deadline).getTime() < Date.now();
const safeUrl = (u?: string | null) => (u && /^https?:\/\//i.test(u.trim()) ? u.trim() : '');
const applyUrl = (j: Listing) => safeUrl(j.url) || safeUrl(j.links?.[0]?.href) || safeUrl(j.bookmark?.url);
const stripTags = (t: string) => t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const descText = (j: Listing) => {
  const d = typeof j.desc === 'string' ? j.desc : j.desc?.html || '';
  return d.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
};
function verificationOf(j: Listing): 'verified' | 'pending' {
  if (j.unverified) return 'pending';
  const s = `${j.source ?? ''} ${applyUrl(j)}`;
  return /official|\.gov\.bd|\.gov\b|\.ac\.|teletalk|bpsc|ugc/i.test(s) ? 'verified' : 'pending';
}
function countdown(deadline?: string | null): string | null {
  if (!deadline) return null;
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86_400_000);
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} left`;
  const hours = Math.floor(diff / 3_600_000);
  return hours > 0 ? `${hours} hour${hours > 1 ? 's' : ''} left` : 'Closing today';
}
const deadlineLabel = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' }) : null;

const JOB_CATS: { key: string; label: string; test: RegExp }[] = [
  { key: 'govt', label: '🏛️ Government', test: /সরকারি|মন্ত্রণালয়|অধিদপ্তর|bpsc|পুলিশ|সেনাবাহিনী|নৌবাহিনী|জেলা প্রশাসন|government|ministry/i },
  { key: 'private', label: '🏢 Private', test: /বেসরকারি|private|ltd|limited|group|company/i },
  { key: 'bank', label: '🏦 Bank', test: /ব্যাংক|bank/i },
  { key: 'ngo', label: '🤝 NGO', test: /\bngo\b|এনজিও|brac|ব্র্যাক/i },
  { key: 'diploma', label: '🛠️ Diploma', test: /diploma|ডিপ্লোমা|polytechnic|পলিটেকনিক/i },
  { key: 'it', label: '💻 IT', test: /\bit\b|software|developer|computer|কম্পিউটার|প্রোগ্রামার|data entry/i },
  { key: 'internship', label: '🎓 Internship', test: /intern|ইন্টার্ন/i },
];

export const ScholarshipsPage: React.FC = () => {
  const { savedScholarshipIds, toggleSaveScholarship, trackToolUsage } = useApp();
  const [tab, setTab] = useState<Tab>('scholarships');
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [lastVerified, setLastVerified] = useState('');
  const [data, setData] = useState<Record<string, Listing[]>>({});
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');
  const [vFilter, setVFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [sortSoon, setSortSoon] = useState(true);
  const [openId, setOpenId] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const meta = await supabase.from('site_meta').select('value').eq('key', 'last_verified').maybeSingle();
        if (!cancelled && meta.data?.value) setLastVerified(String(meta.data.value));
        const { data: rows, error } = await supabase
          .from('content_items')
          .select('category, sort_order, data')
          .in('category', ['jobs', 'remoteJobs', 'scholarships', 'foreignScholarships'])
          .order('category').order('sort_order');
        if (cancelled || error || !rows?.length) return;
        const byCat: Record<string, Listing[]> = {};
        for (const row of rows as { category: string; data: unknown }[]) {
          const items = (Array.isArray(row.data) ? row.data : [row.data]) as Listing[];
          const clean = items.filter((x) => x && typeof x === 'object' && (x.title || x.name) && !/TEST ROW|muse_test/i.test(titleOf(x)));
          if (clean.length) byCat[row.category] = [...(byCat[row.category] ?? []), ...clean];
        }
        if (Object.keys(byCat).length) { setData(byCat); setLive(true); }
      } catch { /* fallback portals below */ }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const scholarships = useMemo(
    () => [...(data.scholarships ?? []), ...(data.foreignScholarships ?? [])].filter((j) => !isExpired(j)),
    [data]);
  const jobs = useMemo(() => (data.jobs ?? []).filter((j) => !isExpired(j)), [data]);
  const remote = useMemo(() => (data.remoteJobs ?? []).filter((j) => !isExpired(j)), [data]);
  const all = useMemo(() => [...scholarships, ...jobs, ...remote], [scholarships, jobs, remote]);
  const saved = useMemo(() => all.filter((j) => savedScholarshipIds.includes(idOf(j))), [all, savedScholarshipIds]);

  const matches = (j: Listing) => {
    const q = search.trim().toLowerCase();
    if (q && !`${titleOf(j)} ${j.org ?? ''} ${j.place ?? ''} ${(j.facts ?? []).map((f) => f.v).join(' ')}`.toLowerCase().includes(q)) return false;
    if (vFilter !== 'all' && verificationOf(j) !== vFilter) return false;
    if (tab === 'jobs' && cat !== 'all') {
      const c = JOB_CATS.find((x) => x.key === cat);
      if (c && !c.test.test(`${titleOf(j)} ${j.org ?? ''} ${descText(j)}`)) return false;
    }
    return true;
  };
  const byDeadline = (a: Listing, b: Listing) =>
    (a.deadline ? new Date(a.deadline).getTime() : Infinity) - (b.deadline ? new Date(b.deadline).getTime() : Infinity);

  const current = (tab === 'scholarships' ? scholarships : tab === 'jobs' ? jobs : tab === 'remote' ? remote : saved)
    .filter(matches)
    .sort((a, b) => (sortSoon ? byDeadline(a, b) : byDeadline(b, a)));

  const closingSoon = all.filter((j) => j.deadline && new Date(j.deadline).getTime() - Date.now() < 7 * 86_400_000).length;

  const share = (j: Listing) => {
    const text = `${titleOf(j)}${j.deadline ? ` — deadline ${deadlineLabel(j.deadline)}` : ''} ${applyUrl(j)}`.trim();
    if (navigator.share) { void navigator.share({ title: titleOf(j), text, url: applyUrl(j) || undefined }).catch(() => {}); }
    else { void navigator.clipboard?.writeText(text); setCopied(titleOf(j)); setTimeout(() => setCopied(''), 2000); }
  };

  const card = (j: Listing) => {
    const id = idOf(j);
    const v = verificationOf(j);
    const cd = countdown(j.deadline);
    const open = openId === id;
    const savedItem = savedScholarshipIds.includes(id);
    return (
      <article key={id} className="flex flex-col rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg">
        <div className="flex flex-wrap items-center gap-1.5">
          {v === 'verified'
            ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-3 w-3" /> Verified</span>
            : <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">⏳ Verification Pending</span>}
          {cd && <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-[11px] font-bold text-red-600 dark:text-red-300"><CalendarClock className="h-3 w-3" /> {cd}</span>}
          {(j.place || j.org) && <span className="rounded-full bg-horizon-muted px-2.5 py-1 text-[11px] font-medium text-horizon-subtext">{j.place || j.org}</span>}
        </div>
        <h3 className="mt-3 font-display text-base font-bold leading-snug text-horizon-text">{titleOf(j)}</h3>
        {j.org && j.place && <p className="mt-0.5 text-xs text-horizon-subtext">{j.org}</p>}
        {j.deadline && <p className="mt-1.5 text-xs font-semibold text-horizon-text">Deadline: {deadlineLabel(j.deadline)}</p>}
        {(j.facts ?? []).slice(0, open ? 12 : 3).map((f, i) => (
          <p key={i} className="mt-1 text-xs text-horizon-subtext"><strong className="text-horizon-text">{stripTags(f.k)}:</strong> {stripTags(f.v)}</p>
        ))}
        {open && (
          <div className="mt-2 space-y-2">
            {j.unverified && <p className="rounded-xl bg-amber-500/10 p-3 text-xs font-semibold text-amber-800 dark:text-amber-200">{stripTags(j.unverified)}</p>}
            {descText(j) && <p className="text-xs leading-relaxed text-horizon-subtext">{descText(j)}</p>}
            {(j.steps ?? []).length > 0 && (
              <div>
                <p className="text-xs font-bold text-horizon-text">{j.stepsTitle ? stripTags(j.stepsTitle) : 'How to apply'}</p>
                <ol className="mt-1 list-decimal space-y-1 pl-5 text-xs text-horizon-subtext">
                  {(j.steps ?? []).map((s, i) => <li key={i}>{stripTags(s)}</li>)}
                </ol>
              </div>
            )}
            {j.source && <p className="text-[11px] italic text-horizon-subtext">{stripTags(j.source)}</p>}
          </div>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          {applyUrl(j) && (
            <a href={applyUrl(j)} target="_blank" rel="noopener noreferrer" onClick={() => trackToolUsage('Opportunity Apply Click')}
              className="ai-gradient-bg inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md shadow-violet-500/30">
              Apply on Official Site <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <button type="button" onClick={() => setOpenId(open ? '' : id)}
            className="rounded-xl border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text">
            {open ? 'Hide Details' : 'Details'}
          </button>
          <button type="button" aria-label={savedItem ? 'Remove from saved' : 'Save'} onClick={() => toggleSaveScholarship(id)}
            className={`rounded-xl border px-2.5 py-2 ${savedItem ? 'border-violet-500 text-violet-600' : 'border-horizon-border text-horizon-subtext'}`}>
            {savedItem ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
          <button type="button" aria-label="Share" onClick={() => share(j)}
            className="rounded-xl border border-horizon-border px-2.5 py-2 text-horizon-subtext"><Copy className="h-4 w-4" /></button>
        </div>
      </article>
    );
  };

  const tabBtn = (id: Tab, label: string, count: number, Icon: React.ElementType) => (
    <button type="button" onClick={() => { setTab(id); setCat('all'); trackToolUsage(`Opportunities ${label}`); }}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext hover:bg-horizon-muted hover:text-horizon-text'}`}>
      <Icon className="h-4 w-4" /> {label} ({count})
    </button>
  );

  return (
    <PageTransition>
      <SEO title="Scholarships & Jobs Bangladesh — Verified, Official Apply Links"
        description="Live scholarships, government and private jobs and remote jobs for Bangladeshi students. Expired listings auto-remove, official apply links only, deadline countdown and saved list."
        path="/scholarships" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-horizon-text">
          Scholarships <span className="ai-gradient-text">& Jobs</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-horizon-subtext">
          Real listings from official sources, updated weekly. Expired listings disappear automatically — apply only on the official site, we charge nothing.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">
            {loading ? 'Loading live listings…' : live ? `🟢 Live data${lastVerified ? ` • Last verified ${deadlineLabel(lastVerified) || lastVerified}` : ''}` : 'Official portals below'}
          </span>
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">🎓 {scholarships.length} scholarships</span>
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">💼 {jobs.length} jobs</span>
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">🌍 {remote.length} remote</span>
          {closingSoon > 0 && <span className="rounded-full bg-red-500/10 px-3 py-1.5 font-bold text-red-600 dark:text-red-300">⏰ {closingSoon} closing within 7 days</span>}
        </div>
        {copied && <p className="mt-2 text-xs font-semibold text-emerald-600">Copied: {copied}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          {tabBtn('scholarships', 'Scholarships', scholarships.length, GraduationCap)}
          {tabBtn('jobs', 'Jobs', jobs.length, Briefcase)}
          {tabBtn('remote', 'Remote Jobs', remote.length, Globe2)}
          {tabBtn('saved', 'Saved', saved.length, BookmarkCheck)}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-horizon-subtext" />
            <input className={`${inputCls} pl-10`} placeholder="Search title, organization, country…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={inputCls} value={vFilter} onChange={(e) => setVFilter(e.target.value as typeof vFilter)}>
            <option value="all">All verification status</option>
            <option value="verified">✅ Verified only</option>
            <option value="pending">⏳ Verification Pending</option>
          </select>
          <button type="button" onClick={() => setSortSoon((v) => !v)}
            className="rounded-xl border border-horizon-border bg-horizon-surface px-3 py-2.5 text-xs font-semibold text-horizon-text">
            {sortSoon ? '⏳ Deadline: nearest first' : '⏳ Deadline: farthest first'}
          </button>
        </div>

        {tab === 'jobs' && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setCat('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${cat === 'all' ? 'ai-gradient-bg text-white' : 'bg-horizon-muted text-horizon-text'}`}>All Jobs</button>
            {JOB_CATS.map((c) => (
              <button key={c.key} type="button" onClick={() => setCat(c.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${cat === c.key ? 'ai-gradient-bg text-white' : 'bg-horizon-muted text-horizon-text'}`}>{c.label}</button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-horizon-muted" />)}
          </div>
        ) : current.length > 0 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{current.map(card)}</div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-horizon-border bg-horizon-surface p-8 text-center">
            <p className="font-display text-base font-bold text-horizon-text">
              {tab === 'saved' ? 'Nothing saved yet' : 'No active listings match'}
            </p>
            <p className="mt-1 text-sm text-horizon-subtext">
              {tab === 'saved'
                ? 'Tap the bookmark on any scholarship or job and it will stay here, synced to your account.'
                : 'Expired listings are removed automatically. Try another search — new listings arrive every week.'}
            </p>
          </div>
        )}

        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-horizon-text">Official Scholarship Portals</h2>
          <p className="mt-1 text-sm text-horizon-subtext">Always-open official portals — check each site for the current application window.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VERIFIED_SCHOLARSHIPS.map((s) => (
              <article key={s.id} className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="h-3 w-3" /> Official Portal
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-horizon-text">{s.title}</h3>
                <p className="mt-0.5 text-xs text-horizon-subtext">{s.provider} • {s.country} • {s.degreeLevel} • {s.fundingType}</p>
                <a href={s.officialUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-4 py-2 text-xs font-bold text-horizon-text">
                  Open Official Site <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
            <ShieldAlert className="h-5 w-5 text-amber-600" /> Your Safety Matters
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-horizon-subtext">
            <li>Student Tools is not the employer or scholarship agency, and we never charge any fee.</li>
            <li>Apply only through the official link on each card. Never send money to anyone promising a job or scholarship.</li>
            <li>"Verified" means the source is clearly official. "Verification Pending" means check the official circular yourself before applying.</li>
          </ul>
          <a href="mailto:autojukti@gmail.com?subject=Report%20incorrect%20listing%20on%20Student%20Tools"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-text">
            <Flag className="h-3.5 w-3.5" /> Report Incorrect Information
          </a>
        </section>
      </div>
    </PageTransition>
  );
};
