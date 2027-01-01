import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, CalendarClock, CheckCircle2, ExternalLink, FileCheck2, GraduationCap, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* Study Abroad guide: country comparison with official portals,
   application checklist, document checklist, intake timeline
   planner. Costs are broad ranges only — always confirm on the
   official university/country site. No agent, no fees here. */

interface Country {
  name: string; flag: string; budget: 'Low' | 'Medium' | 'High';
  tuition: string; living: string; work: string; after: string;
  language: string; portal: string; portalName: string; note: string;
}
const COUNTRIES: Country[] = [
  { name: 'Germany', flag: '🇩🇪', budget: 'Low', tuition: 'Public universities: mostly no tuition fee (small semester fee)', living: 'About €900–1,200/month', work: 'Part-time work allowed for students (hour limits apply)', after: '18-month job-seeking residence after graduation', language: 'Many Masters in English; German helps for jobs', portal: 'https://www.study-in-germany.de/en/', portalName: 'Study in Germany (DAAD)', note: 'Best low-cost option in Europe. Blocked account usually required for visa.' },
  { name: 'Japan', flag: '🇯🇵', budget: 'Medium', tuition: 'National universities about ¥535,800/year', living: 'About ¥80,000–130,000/month', work: 'Part-time up to 28 hours/week with permission', after: 'Job-hunting visa extension possible', language: 'English programs growing; Japanese helps a lot', portal: 'https://www.studyinjapan.go.jp/en/', portalName: 'Study in Japan (official)', note: 'MEXT scholarship can cover tuition + living.' },
  { name: 'Netherlands', flag: '🇳🇱', budget: 'Medium', tuition: 'About €8,000–20,000/year for non-EU', living: 'About €900–1,400/month', work: 'Part-time with restrictions for non-EU students', after: '1-year orientation year after graduation', language: 'Most Masters fully in English', portal: 'https://www.studyinnl.org', portalName: 'Study in NL (official)', note: 'Huge choice of English-taught programs.' },
  { name: 'Ireland', flag: '🇮🇪', budget: 'Medium', tuition: 'About €10,000–25,000/year', living: 'About €1,000–1,500/month', work: 'Part-time during term, full-time in holidays', after: '2-year stay-back for Masters graduates', language: 'English-speaking country', portal: 'https://www.educationinireland.com', portalName: 'Education in Ireland (official)', note: 'Big tech companies hire many graduates.' },
  { name: 'Canada', flag: '🇨🇦', budget: 'High', tuition: 'About CAD 20,000–40,000/year', living: 'About CAD 1,200–2,000/month', work: 'Off-campus work during studies (hour limits apply)', after: 'Post-graduation work permit up to 3 years', language: 'English (French in Quebec)', portal: 'https://www.educanada.ca', portalName: 'EduCanada (official)', note: 'Strong immigration pathway after study. Rules change often — check official site.' },
  { name: 'United Kingdom', flag: '🇬🇧', budget: 'High', tuition: 'About £15,000–35,000/year', living: 'About £900–1,500/month', work: 'Part-time during term (usually 20 hrs/week)', after: 'Graduate visa 2 years after degree', language: 'English-speaking; 1-year Masters saves time', portal: 'https://study-uk.britishcouncil.org', portalName: 'Study UK (British Council)', note: '1-year Masters = faster, but high yearly cost.' },
  { name: 'Australia', flag: '🇦🇺', budget: 'High', tuition: 'About AUD 30,000–50,000/year', living: 'About AUD 1,500–2,500/month', work: 'Part-time during term (hour limits apply)', after: 'Temporary Graduate visa after study', language: 'English-speaking country', portal: 'https://www.studyaustralia.gov.au', portalName: 'Study Australia (official)', note: 'Australia Awards scholarship is fully funded.' },
  { name: 'United States', flag: '🇺🇸', budget: 'High', tuition: 'About $20,000–60,000/year', living: 'About $1,200–2,500/month', work: 'On-campus work; internships with CPT/OPT rules', after: 'OPT work period after graduation (longer for STEM)', language: 'English; TOEFL/IELTS usually required', portal: 'https://educationusa.state.gov', portalName: 'EducationUSA (official)', note: 'Most universities in the world; funding possible for PhD.' },
];
const STEPS = [
  'Choose country and course', 'Check entry requirements (GPA, IELTS/TOEFL)',
  'Take IELTS / TOEFL test', 'Shortlist 5–8 universities',
  'Write SOP / personal statement', 'Collect recommendation letters',
  'Apply before deadlines', 'Apply for scholarships',
  'Receive offer letter', 'Pay tuition deposit (only to university account)',
  'Prepare visa documents + funds proof', 'Visa interview / application',
  'Book flight + accommodation', 'Fly and register at university',
];
const DOCS = [
  'Passport (valid 1+ year)', 'Academic transcripts + certificates',
  'IELTS / TOEFL score report', 'SOP / personal statement',
  'Recommendation letters (2–3)', 'CV / resume',
  'Bank statement / funds proof', 'Offer letter from university',
  'Tuition payment receipt', 'Health insurance', 'Passport-size photos',
  'Visa application form',
];
const cardCls = 'rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card';
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text';

export const StudyAbroadPage: React.FC = () => {
  const { trackToolUsage } = useApp();
  const [tab, setTab] = useState<'countries' | 'checklist' | 'timeline'>('countries');
  const [budget, setBudget] = useState('ALL');
  const [done, setDone] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('st_abroad_done') || '[]'); } catch { return []; }
  });
  const [intake, setIntake] = useState('2027-09');
  useEffect(() => { localStorage.setItem('st_abroad_done', JSON.stringify(done)); }, [done]);
  const toggle = (item: string) => setDone((d) => d.includes(item) ? d.filter((x) => x !== item) : [...d, item]);
  const progress = Math.round((done.length / (STEPS.length + DOCS.length)) * 100);
  const visible = COUNTRIES.filter((c) => budget === 'ALL' || c.budget === budget);

  const timeline = useMemo(() => {
    const [y, m] = intake.split('-').map(Number);
    if (!y || !m) return [];
    const at = (monthsBefore: number) => {
      const d = new Date(y, m - 1 - monthsBefore, 1);
      return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    };
    return [
      [12, 'Research countries, courses and scholarships'],
      [10, 'Take IELTS / TOEFL test'],
      [9, 'Shortlist universities, start SOP'],
      [8, 'Submit applications + scholarship applications'],
      [5, 'Offers arrive — choose university, pay deposit'],
      [4, 'Prepare visa documents and funds proof'],
      [3, 'Apply for student visa'],
      [1, 'Book flight and accommodation'],
      [0, 'Fly, register at university, start classes 🎓'],
    ].map(([mb, label]) => ({ when: at(mb as number), label: label as string }));
  }, [intake]);

  const checkList = (title: string, items: string[]) => (
    <div className={cardCls}>
      <h2 className="font-display text-base font-bold text-horizon-text">{title}</h2>
      <div className="mt-3 space-y-1.5">
        {items.map((item) => (
          <label key={item} className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-horizon-muted/60 px-3 py-2.5 text-sm text-horizon-text">
            <input type="checkbox" checked={done.includes(item)} onChange={() => toggle(item)} className="h-4 w-4 shrink-0 accent-violet-600" />
            <span className={done.includes(item) ? 'text-horizon-subtext line-through' : ''}>{item}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <PageTransition>
      <SEO title="Study Abroad Guide — Countries, Costs, Checklist, Timeline"
        description="Compare studying in Germany, Japan, Netherlands, Ireland, Canada, UK, Australia and USA with official portals, application checklist, document list and intake timeline planner."
        path="/study-abroad" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-horizon-text">Study <span className="ai-gradient-text">Abroad</span> Guide</h1>
        <p className="mt-1 text-sm text-horizon-subtext">Compare 8 countries, follow the checklist, plan your timeline. Official links only — no agent, no fees.</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {([['countries', '🌍 Countries'], ['checklist', `✅ My Checklist (${progress}%)`], ['timeline', '🗓️ Timeline Planner']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext shadow-card hover:text-horizon-text'}`}>
              {label}
            </button>
          ))}
          <Link to="/scholarships" className="rounded-full bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-subtext shadow-card hover:text-horizon-text">🎓 Scholarships</Link>
          <Link to="/ielts-prep" className="rounded-full bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-subtext shadow-card hover:text-horizon-text">🎧 IELTS Prep</Link>
          <Link to="/calculators" className="inline-flex items-center gap-1 rounded-full bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-subtext shadow-card hover:text-horizon-text">
            <Calculator className="h-3.5 w-3.5" /> Cost Calculator
          </Link>
        </div>

        {tab === 'countries' && (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              {['ALL', 'Low', 'Medium', 'High'].map((b) => (
                <button key={b} type="button" onClick={() => setBudget(b)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${budget === b ? 'ai-gradient-bg text-white' : 'bg-horizon-surface text-horizon-subtext shadow-card'}`}>
                  {b === 'ALL' ? 'All budgets' : `${b} budget`}
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {visible.map((c) => (
                <article key={c.name} className={cardCls}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-horizon-text">{c.flag} {c.name}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${c.budget === 'Low' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : c.budget === 'Medium' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-red-500/10 text-red-600'}`}>
                      {c.budget} budget
                    </span>
                  </div>
                  <dl className="mt-3 space-y-1.5 text-sm text-horizon-subtext">
                    <div><dt className="inline font-bold text-horizon-text">Tuition: </dt><dd className="inline">{c.tuition}</dd></div>
                    <div><dt className="inline font-bold text-horizon-text">Living: </dt><dd className="inline">{c.living}</dd></div>
                    <div><dt className="inline font-bold text-horizon-text">Student work: </dt><dd className="inline">{c.work}</dd></div>
                    <div><dt className="inline font-bold text-horizon-text">After study: </dt><dd className="inline">{c.after}</dd></div>
                    <div><dt className="inline font-bold text-horizon-text">Language: </dt><dd className="inline">{c.language}</dd></div>
                  </dl>
                  <p className="mt-2 text-sm leading-relaxed text-horizon-subtext">💡 {c.note}</p>
                  <a href={c.portal} target="_blank" rel="noopener noreferrer" onClick={() => trackToolUsage('Study Abroad Portal')}
                    className="ai-gradient-bg mt-3 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-500/30">
                    <GraduationCap className="h-4 w-4" /> {c.portalName} <ExternalLink className="h-3 w-3" />
                  </a>
                </article>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Costs are broad ranges and visa/work rules change. Always confirm the exact tuition, deadlines and rules on the official country portal and university website before paying anything. Never pay an agent who promises a guaranteed visa or scholarship.
            </p>
          </>
        )}

        {tab === 'checklist' && (
          <>
            <div className="mt-5 rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
              <div className="flex items-center justify-between text-sm font-bold text-horizon-text">
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-violet-500" /> Your study abroad progress</span>
                <span>{done.length}/{STEPS.length + DOCS.length} • {progress}%</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-horizon-muted">
                <div className="ai-gradient-bg h-full rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              {progress === 100 && <p className="mt-2 text-sm font-bold text-emerald-600">🎉 Everything ready. Safe flight!</p>}
            </div>
            <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
              {checkList('🪜 Application Steps', STEPS)}
              {checkList('📁 Document Checklist', DOCS)}
            </div>
          </>
        )}

        {tab === 'timeline' && (
          <div className="mt-5 grid items-start gap-5 lg:grid-cols-3">
            <div className={cardCls}>
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <CalendarClock className="h-5 w-5 text-violet-500" /> When do you start?
              </h2>
              <label className="mt-3 block text-xs font-bold text-horizon-subtext">Intake month
                <input type="month" className={`${inputCls} mt-1`} value={intake} onChange={(e) => setIntake(e.target.value)} />
              </label>
              <p className="mt-3 text-xs leading-relaxed text-horizon-subtext">
                A safe plan starts about 12 months before classes. Scholarships often close earlier — check each deadline on the official site.
              </p>
              <Link to="/dashboard" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 hover:underline">
                <FileCheck2 className="h-4 w-4" /> Add deadlines to my Dashboard
              </Link>
            </div>
            <div className={`${cardCls} lg:col-span-2`}>
              <h2 className="font-display text-base font-bold text-horizon-text">Your month-by-month plan</h2>
              <ol className="mt-4 space-y-0">
                {timeline.map((t, i) => (
                  <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < timeline.length - 1 && <span className="absolute left-[7px] top-5 h-full w-0.5 bg-horizon-border" />}
                    <span className={`relative mt-1 h-4 w-4 shrink-0 rounded-full ${i === timeline.length - 1 ? 'ai-gradient-bg' : 'border-2 border-violet-400 bg-horizon-surface'}`} />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-violet-600">{t.when}</p>
                      <p className="text-sm font-semibold text-horizon-text">{t.label}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};
