import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, ExternalLink, Lock, Mic, RotateCcw, ShieldAlert, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* Career guide: career paths with skill roadmaps, interview
   practice with AI feedback (Premium), free learning resources.
   No invented salaries — check real job posts for pay. */

interface Path { name: string; emoji: string; about: string; skills: string[]; roadmap: string[] }
const PATHS: Path[] = [
  { name: 'Software Developer', emoji: '💻', about: 'Build websites, apps and software. Remote work is common.', skills: ['HTML/CSS/JavaScript', 'One language deeply (Python or JS)', 'Git & GitHub', 'Databases', 'Problem solving'], roadmap: ['Learn HTML, CSS, JavaScript basics', 'Build 3 small projects', 'Learn React or Python', 'Put projects on GitHub', 'Make CV + LinkedIn', 'Apply for internships/junior roles'] },
  { name: 'Data Analyst', emoji: '📊', about: 'Turn data into decisions for companies.', skills: ['Excel', 'SQL', 'Python (pandas)', 'Charts & dashboards', 'Statistics basics'], roadmap: ['Master Excel + SQL', 'Learn Python pandas', 'Build 2 data projects', 'Learn Power BI or Tableau', 'Make portfolio', 'Apply for analyst roles'] },
  { name: 'Digital Marketer', emoji: '📣', about: 'Grow brands with social media, ads and SEO.', skills: ['Social media', 'SEO basics', 'Ads (Meta/Google)', 'Copywriting', 'Analytics'], roadmap: ['Learn marketing basics free', 'Run a practice page', 'Learn Meta + Google ads', 'Get free certificates', 'Build portfolio of results', 'Apply / freelance'] },
  { name: 'UI/UX Designer', emoji: '🎨', about: 'Design how apps and websites look and feel.', skills: ['Figma', 'Design basics', 'User research', 'Prototyping', 'Portfolio'], roadmap: ['Learn Figma free', 'Copy 5 good designs to practice', 'Design 3 own projects', 'Build portfolio site', 'Share on Behance/Dribbble', 'Apply for junior roles'] },
  { name: 'AI / Automation Specialist', emoji: '🤖', about: 'Build AI tools and automate business work — fast growing field.', skills: ['Python basics', 'AI APIs', 'Automation tools (n8n etc.)', 'Prompt writing', 'Problem solving'], roadmap: ['Learn Python basics', 'Play with free AI APIs', 'Build 3 automation projects', 'Learn one automation platform deeply', 'Show projects publicly', 'Apply / offer freelance service'] },
  { name: 'Healthcare Professional', emoji: '🩺', about: 'Doctor, nurse, pharmacist — needs formal degree and license.', skills: ['Science subjects', 'Degree + license', 'Communication', 'Patience', 'Teamwork'], roadmap: ['Strong science in school', 'Get into medical/nursing school', 'Complete degree + internship', 'Pass licensing exam', 'Specialize if you want', 'Apply to hospitals'] },
  { name: 'Teacher / Educator', emoji: '🍎', about: 'Teach in schools, universities or online.', skills: ['Subject mastery', 'Communication', 'Patience', 'Lesson planning', 'Online tools'], roadmap: ['Master your subject', 'Get teaching qualification', 'Practice teaching (tutoring)', 'Build online presence', 'Apply to schools/platforms', 'Keep learning new methods'] },
  { name: 'Business / Entrepreneur', emoji: '🚀', about: 'Start your own business or freelancing service.', skills: ['One sellable skill', 'Marketing', 'Money basics', 'Communication', 'Consistency'], roadmap: ['Pick one skill people pay for', 'Learn it well', 'Find first 3 clients', 'Deliver great work, get reviews', 'Raise prices slowly', 'Build a small team'] },
];
const RESOURCES = [
  { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org', about: 'Free coding courses + certificates' },
  { name: 'Khan Academy', url: 'https://www.khanacademy.org', about: 'Free maths, science, economics lessons' },
  { name: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu', about: 'Free MIT university course materials' },
  { name: 'Coursera', url: 'https://www.coursera.org', about: 'University courses; many free to audit' },
  { name: 'edX', url: 'https://www.edx.org', about: 'University courses; free audit option' },
  { name: 'Grow with Google', url: 'https://grow.google', about: 'Free career certificates and skills' },
  { name: 'Microsoft Learn', url: 'https://learn.microsoft.com', about: 'Free tech training from Microsoft' },
];
const QUESTIONS = [
  'Tell me about yourself.',
  'Why do you want this job?',
  'What is your biggest strength?',
  'What is your biggest weakness, and how are you improving it?',
  'Tell me about a difficult problem you solved.',
  'Where do you see yourself in 5 years?',
  'Why should we hire you?',
  'Do you have any questions for us?',
];
const BRAIN = 'https://n8n-f2ty.srv1670697.hstgr.cloud/webhook/ai-study-international';
const cardCls = 'rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card';
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text';

export const CareerPage: React.FC = () => {
  const { user, authLoading, trackToolUsage } = useApp();
  const isPremium = user?.plan === 'premium' || user?.role === 'admin';
  const [tab, setTab] = useState<'paths' | 'interview' | 'resources'>('paths');
  const [selected, setSelected] = useState(PATHS[0].name);
  const [done, setDone] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('st_career_done') || '[]'); } catch { return []; }
  });
  const [qIdx, setQIdx] = useState(0);
  const [role, setRole] = useState('Software Developer');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { localStorage.setItem('st_career_done', JSON.stringify(done)); }, [done]);
  const path = PATHS.find((p) => p.name === selected) || PATHS[0];
  const toggle = (item: string) => setDone((d) => d.includes(item) ? d.filter((x) => x !== item) : [...d, item]);
  const pathDone = path.roadmap.filter((r) => done.includes(`${path.name}:${r}`)).length;

  const checkAnswer = async () => {
    setBusy(true); setError(''); setFeedback('');
    trackToolUsage('Career Interview');
    try {
      const res = await fetch(BRAIN, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `You are a friendly job interview coach. Role: ${role}. Interview question: "${QUESTIONS[qIdx]}" Candidate answer: "${answer}"\nGive: score out of 10, what was good, what to improve, and a stronger example answer in simple English.`,
          subject: 'Career', hasImage: false,
        }),
      });
      const j = await res.json();
      if (!j.answer) throw new Error('empty');
      setFeedback(j.answer);
    } catch { setError('Could not get feedback — please try again.'); }
    finally { setBusy(false); }
  };

  return (
    <PageTransition>
      <SEO title="Career Guide — Paths, Roadmaps, Interview Practice"
        description="Explore 8 career paths with skill roadmaps, practice job interviews with AI feedback, and learn free from freeCodeCamp, Khan Academy, MIT OpenCourseWare and more."
        path="/career" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-horizon-text">Career <span className="ai-gradient-text">Guide</span></h1>
        <p className="mt-1 text-sm text-horizon-subtext">Pick a path, follow the roadmap, practice interviews, learn free.</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {([['paths', '🧭 Career Paths'], ['interview', '🎤 Interview Practice'], ['resources', '📚 Free Learning']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext shadow-card hover:text-horizon-text'}`}>
              {label}
            </button>
          ))}
          <Link to="/cv-builder" className="rounded-full bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-subtext shadow-card hover:text-horizon-text">📄 CV Builder</Link>
          <Link to="/scholarships" className="rounded-full bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-subtext shadow-card hover:text-horizon-text">💼 Jobs & Internships</Link>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-xs font-semibold text-red-600">{error}</p>}

        {tab === 'paths' && (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PATHS.map((p) => (
                <button key={p.name} type="button" onClick={() => setSelected(p.name)}
                  className={`rounded-2xl border p-4 text-left shadow-card transition-all ${selected === p.name ? 'border-violet-500 bg-violet-500/5' : 'border-horizon-border bg-horizon-surface hover:border-violet-300'}`}>
                  <span className="text-2xl" aria-hidden>{p.emoji}</span>
                  <span className="mt-1 block font-display text-sm font-bold text-horizon-text">{p.name}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-horizon-subtext">{p.about}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
              <div className={cardCls}>
                <h2 className="font-display text-lg font-bold text-horizon-text">{path.emoji} {path.name} — Skills You Need</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {path.skills.map((s) => (
                    <span key={s} className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">{s}</span>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-horizon-subtext">
                  Salary depends on country, city and experience — always check real job posts for pay.
                  Build skills, make projects, and your value grows.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link to="/cv-builder" className="ai-gradient-bg rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-500/30">Make My CV</Link>
                  <button type="button" onClick={() => { setRole(path.name); setTab('interview'); }}
                    className="rounded-xl border border-horizon-border px-4 py-2.5 text-xs font-bold text-horizon-text">Practice Interview</button>
                </div>
              </div>
              <div className={cardCls}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-horizon-text">🪜 Your Roadmap</h2>
                  <span className="text-xs font-bold text-violet-600">{pathDone}/{path.roadmap.length} done</span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-horizon-muted">
                  <div className="ai-gradient-bg h-full rounded-full transition-all" style={{ width: `${(pathDone / path.roadmap.length) * 100}%` }} />
                </div>
                <div className="mt-4 space-y-1.5">
                  {path.roadmap.map((step, i) => {
                    const key = `${path.name}:${step}`;
                    return (
                      <label key={step} className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-horizon-muted/60 px-3 py-2.5 text-sm text-horizon-text">
                        <input type="checkbox" checked={done.includes(key)} onChange={() => toggle(key)} className="h-4 w-4 shrink-0 accent-violet-600" />
                        <span className={done.includes(key) ? 'text-horizon-subtext line-through' : ''}><strong>{i + 1}.</strong> {step}</span>
                      </label>
                    );
                  })}
                </div>
                {pathDone === path.roadmap.length && <p className="mt-3 text-sm font-bold text-emerald-600">🎉 Roadmap complete — now apply with confidence!</p>}
              </div>
            </div>
          </>
        )}

        {tab === 'interview' && (
          !authLoading && !isPremium ? (
            <div className="ai-gradient-bg mt-6 rounded-3xl p-8 text-center text-white shadow-lg shadow-violet-500/30">
              <Lock className="mx-auto h-10 w-10" />
              <h2 className="mt-3 font-display text-2xl font-extrabold">AI Interview Practice is Premium</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-white/85">
                {user ? 'Your account is Free. Premium payment is not live yet, so there is nothing to buy right now.'
                  : 'Log in first. Interview practice unlocks with a Premium account. Payment is not live yet.'}
              </p>
              {!user && <Link to="/auth" className="mt-4 inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-violet-700">Log In / Sign Up</Link>}
            </div>
          ) : (
            <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
              <div className={cardCls}>
                <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-horizon-text">
                  <Mic className="h-5 w-5 text-violet-500" /> Interview Practice
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300"><Crown className="h-3.5 w-3.5" /> PREMIUM</span>
                </h2>
                <label className="mt-3 block text-xs font-bold text-horizon-subtext">Job role
                  <select className={`${inputCls} mt-1`} value={role} onChange={(e) => setRole(e.target.value)}>
                    {PATHS.map((p) => <option key={p.name}>{p.name}</option>)}
                  </select>
                </label>
                <p className="mt-4 rounded-2xl bg-horizon-muted/60 p-4 text-base font-bold text-horizon-text">
                  Q{qIdx + 1}. {QUESTIONS[qIdx]}
                </p>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => {
                    window.speechSynthesis?.cancel();
                    const u = new SpeechSynthesisUtterance(QUESTIONS[qIdx]); u.lang = 'en-US';
                    window.speechSynthesis?.speak(u);
                  }} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-4 py-2 text-xs font-bold text-horizon-text">
                    <Volume2 className="h-4 w-4" /> Hear Question
                  </button>
                  <button type="button" onClick={() => { setQIdx((qIdx + 1) % QUESTIONS.length); setAnswer(''); setFeedback(''); }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-4 py-2 text-xs font-bold text-horizon-text">
                    <RotateCcw className="h-4 w-4" /> Next Question
                  </button>
                </div>
                <textarea rows={6} className={`${inputCls} mt-3 leading-relaxed`} value={answer}
                  onChange={(e) => setAnswer(e.target.value)} placeholder="Write your answer like you would speak it…" />
                <button type="button" disabled={busy || answer.trim().split(/\s+/).length < 10} onClick={checkAnswer}
                  className="ai-gradient-bg mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
                  {busy ? 'Coach is checking…' : 'Get AI Feedback'}
                </button>
              </div>
              <div className={cardCls}>
                <h2 className="font-display text-base font-bold text-horizon-text">Coach Feedback</h2>
                {feedback
                  ? <div className="mt-2 max-h-[520px] overflow-y-auto pr-1">
                      {feedback.split('\n').map((line, i) => {
                        const t = line.trim().replace(/^#{1,3}\s/, '').replace(/\*\*(.+?)\*\*/g, '$1');
                        return t ? <p key={i} className="mb-2 text-sm leading-relaxed text-horizon-subtext">{t}</p> : null;
                      })}
                    </div>
                  : <p className="mt-3 text-sm text-horizon-subtext">Answer the question, then get a score, improvements and a stronger example answer.</p>}
              </div>
            </div>
          )
        )}

        {tab === 'resources' && (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {RESOURCES.map((r) => (
                <a key={r.name} href={r.url} target="_blank" rel="noopener noreferrer" onClick={() => trackToolUsage('Career Resource')}
                  className={`${cardCls} block transition-all hover:border-violet-300`}>
                  <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-horizon-text">
                    {r.name} <ExternalLink className="h-3.5 w-3.5 text-violet-500" />
                  </span>
                  <span className="mt-1 block text-sm text-horizon-subtext">{r.about}</span>
                  <span className="mt-2 inline-block rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">FREE</span>
                </a>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Job safety: a real employer never asks you to pay for a job, training kit or visa before hiring. If someone asks for money first, it is almost certainly a scam — report and walk away.
            </p>
          </>
        )}
      </div>
    </PageTransition>
  );
};
