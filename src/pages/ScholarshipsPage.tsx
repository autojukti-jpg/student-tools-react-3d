import React, { useMemo, useState } from 'react';
import {
  Bookmark, BookmarkCheck, Briefcase, CheckCircle2, Copy, ExternalLink,
  Flag, GraduationCap, Search, ShieldAlert, ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAREER_OPPORTUNITIES, COUNTRIES, VERIFIED_SCHOLARSHIPS } from '../data/platformData';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* International scholarships + jobs for foreign students, English only.
   Official portals only — never invented listings, deadlines or amounts.
   Deadline windows are the usual annual cycle; always confirm the exact
   dates on the official site. */

type Tab = 'scholarships' | 'jobs' | 'saved';
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text';
const countryName = (code: string) =>
  code === 'GLOBAL' ? 'Worldwide' : COUNTRIES.find((c) => c.code === code)?.name || code;

export const ScholarshipsPage: React.FC = () => {
  const { savedScholarshipIds, toggleSaveScholarship, trackToolUsage } = useApp();
  const [tab, setTab] = useState<Tab>('scholarships');
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('ALL');
  const [degree, setDegree] = useState('ALL');
  const [funding, setFunding] = useState('ALL');
  const [jobType, setJobType] = useState('ALL');
  const [myGpa, setMyGpa] = useState(3.4);
  const [copied, setCopied] = useState('');

  const scholarships = useMemo(() => VERIFIED_SCHOLARSHIPS.filter((s) => {
    const q = search.trim().toLowerCase();
    return (!q || `${s.title} ${s.provider} ${s.subjects.join(' ')}`.toLowerCase().includes(q))
      && (country === 'ALL' || s.country === country)
      && (degree === 'ALL' || s.degreeLevel === degree)
      && (funding === 'ALL' || s.fundingType === funding);
  }), [search, country, degree, funding]);

  const jobs = useMemo(() => CAREER_OPPORTUNITIES.filter((j) => {
    const q = search.trim().toLowerCase();
    return (!q || `${j.title} ${j.organization} ${j.category}`.toLowerCase().includes(q))
      && (country === 'ALL' || j.country === country)
      && (jobType === 'ALL' || j.type === jobType);
  }), [search, country, jobType]);

  const savedScholarships = VERIFIED_SCHOLARSHIPS.filter((s) => savedScholarshipIds.includes(s.id));
  const savedJobs = CAREER_OPPORTUNITIES.filter((j) => savedScholarshipIds.includes(j.id));

  const share = (title: string, url: string) => {
    if (navigator.share) { void navigator.share({ title, url }).catch(() => {}); }
    else { void navigator.clipboard?.writeText(`${title} — ${url}`); setCopied(title); setTimeout(() => setCopied(''), 2000); }
  };

  const saveBtn = (id: string) => {
    const saved = savedScholarshipIds.includes(id);
    return (
      <button type="button" aria-label={saved ? 'Remove from saved' : 'Save'} onClick={() => toggleSaveScholarship(id)}
        className={`rounded-xl border px-2.5 py-2 ${saved ? 'border-violet-500 text-violet-600' : 'border-horizon-border text-horizon-subtext'}`}>
        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      </button>
    );
  };

  const scholarshipCard = (s: (typeof VERIFIED_SCHOLARSHIPS)[number]) => {
    const eligible = myGpa >= s.minGpa;
    return (
      <article key={s.id} className="flex flex-col rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" /> Official Portal
          </span>
          <span className="rounded-full bg-horizon-muted px-2.5 py-1 text-[11px] font-medium text-horizon-subtext">{countryName(s.country)}</span>
          <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">{s.fundingType}</span>
        </div>
        <h3 className="mt-3 font-display text-base font-bold leading-snug text-horizon-text">{s.title}</h3>
        <p className="mt-0.5 text-xs text-horizon-subtext">{s.provider} • {s.degreeLevel}</p>
        <p className="mt-2 text-xs leading-relaxed text-horizon-subtext">{s.eligibilitySummary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {s.subjects.slice(0, 4).map((sub) => (
            <span key={sub} className="rounded-full bg-horizon-muted/70 px-2 py-0.5 text-[11px] text-horizon-subtext">{sub}</span>
          ))}
        </div>
        <p className="mt-3 text-xs font-semibold text-horizon-text">🗓️ Usual window: {s.deadline}</p>
        <p className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${eligible ? 'text-emerald-600' : 'text-amber-600'}`}>
          {eligible ? <><CheckCircle2 className="h-3.5 w-3.5" /> Your GPA {myGpa.toFixed(1)} meets the {s.minGpa.toFixed(1)} guide</>
            : <>Guide GPA {s.minGpa.toFixed(1)} — your {myGpa.toFixed(1)} is below it</>}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackToolUsage('Scholarship Official Click')}
            className="ai-gradient-bg inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md shadow-violet-500/30">
            Apply on Official Site <ExternalLink className="h-3.5 w-3.5" />
          </a>
          {saveBtn(s.id)}
          <button type="button" aria-label="Share" onClick={() => share(s.title, s.officialUrl)}
            className="rounded-xl border border-horizon-border px-2.5 py-2 text-horizon-subtext"><Copy className="h-4 w-4" /></button>
        </div>
      </article>
    );
  };

  const jobCard = (j: (typeof CAREER_OPPORTUNITIES)[number]) => (
    <article key={j.id} className="flex flex-col rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-3 w-3" /> Official Portal
        </span>
        <span className="rounded-full bg-horizon-muted px-2.5 py-1 text-[11px] font-medium text-horizon-subtext">{countryName(j.country)}</span>
        <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">{j.type}</span>
      </div>
      <h3 className="mt-3 font-display text-base font-bold leading-snug text-horizon-text">{j.title}</h3>
      <p className="mt-0.5 text-xs text-horizon-subtext">{j.organization} • {j.category}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <a href={j.officialUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackToolUsage('Job Portal Click')}
          className="ai-gradient-bg inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md shadow-violet-500/30">
          Open Job Portal <ExternalLink className="h-3.5 w-3.5" />
        </a>
        {saveBtn(j.id)}
        <button type="button" aria-label="Share" onClick={() => share(j.title, j.officialUrl)}
          className="rounded-xl border border-horizon-border px-2.5 py-2 text-horizon-subtext"><Copy className="h-4 w-4" /></button>
      </div>
    </article>
  );

  const tabBtn = (id: Tab, label: string, count: number, Icon: React.ElementType) => (
    <button type="button" onClick={() => { setTab(id); trackToolUsage(`Opportunities ${label}`); }}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext hover:bg-horizon-muted hover:text-horizon-text'}`}>
      <Icon className="h-4 w-4" /> {label} ({count})
    </button>
  );

  const empty = (text: string) => (
    <div className="mt-8 rounded-2xl border border-dashed border-horizon-border bg-horizon-surface p-8 text-center">
      <p className="text-sm text-horizon-subtext">{text}</p>
    </div>
  );

  return (
    <PageTransition>
      <SEO title="International Scholarships & Student Jobs — Official Portals"
        description="Fully funded international scholarships (Chevening, DAAD, Fulbright, MEXT, Erasmus Mundus and more) and official student job, internship and remote-work portals worldwide."
        path="/scholarships" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-horizon-text">
          International Scholarships <span className="ai-gradient-text">& Jobs</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-horizon-subtext">
          Official portals for students worldwide — fully funded scholarships, internships, graduate and remote jobs. Apply only on the official site; we charge nothing.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">🎓 {VERIFIED_SCHOLARSHIPS.length} scholarships</span>
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">💼 {CAREER_OPPORTUNITIES.length} job portals</span>
          <span className="rounded-full bg-horizon-surface px-3 py-1.5 font-semibold text-horizon-text shadow-card">🌍 Worldwide</span>
        </div>
        {copied && <p className="mt-2 text-xs font-semibold text-emerald-600">Copied: {copied}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          {tabBtn('scholarships', 'Scholarships', scholarships.length, GraduationCap)}
          {tabBtn('jobs', 'Jobs & Internships', jobs.length, Briefcase)}
          {tabBtn('saved', 'Saved', savedScholarships.length + savedJobs.length, BookmarkCheck)}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-horizon-subtext" />
            <input className={`${inputCls} pl-10`} placeholder="Search scholarship, provider, subject…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={inputCls} value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="ALL">All countries</option>
            <option value="GLOBAL">Worldwide</option>
            {COUNTRIES.filter((c) => c.code !== 'GLOBAL').map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
          {tab === 'scholarships' ? (
            <>
              <select className={inputCls} value={degree} onChange={(e) => setDegree(e.target.value)}>
                <option value="ALL">All degree levels</option>
                <option>Undergraduate</option><option>Masters</option><option>PhD</option>
              </select>
              <select className={inputCls} value={funding} onChange={(e) => setFunding(e.target.value)}>
                <option value="ALL">All funding</option>
                <option>Fully Funded</option><option>Partially Funded</option>
              </select>
            </>
          ) : (
            <select className={inputCls} value={jobType} onChange={(e) => setJobType(e.target.value)}>
              <option value="ALL">All job types</option>
              <option>Internship</option><option>Remote</option><option>Part-Time</option><option>Graduate</option>
            </select>
          )}
        </div>

        {tab === 'scholarships' && (
          <>
            <div className="mt-4 flex max-w-sm items-center gap-3 rounded-2xl border border-horizon-border bg-horizon-surface p-3 shadow-card">
              <span className="text-xs font-semibold text-horizon-text">My GPA</span>
              <input type="range" min={2} max={4} step={0.1} value={myGpa} onChange={(e) => setMyGpa(+e.target.value)} className="flex-1 accent-violet-600" />
              <strong className="ai-gradient-text text-lg font-extrabold">{myGpa.toFixed(1)}</strong>
            </div>
            {scholarships.length
              ? <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{scholarships.map(scholarshipCard)}</div>
              : empty('No scholarships match your filters. Try another country or degree level.')}
          </>
        )}
        {tab === 'jobs' && (jobs.length
          ? <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{jobs.map(jobCard)}</div>
          : empty('No job portals match your filters.'))}
        {tab === 'saved' && (savedScholarships.length + savedJobs.length
          ? <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{savedScholarships.map(scholarshipCard)}{savedJobs.map(jobCard)}</div>
          : empty('Nothing saved yet. Tap the bookmark on any scholarship or job portal and it will stay here, synced to your account.'))}

        <section className="mt-10 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
            <ShieldAlert className="h-5 w-5 text-amber-600" /> Your Safety Matters
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-horizon-subtext">
            <li>Student Tools is not the university, employer or scholarship agency, and we never charge any fee.</li>
            <li>Apply only through the official link on each card. Never send money to anyone promising admission, a scholarship or a job.</li>
            <li>Deadline windows shown are the usual annual cycle — always confirm exact dates and eligibility on the official site.</li>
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
