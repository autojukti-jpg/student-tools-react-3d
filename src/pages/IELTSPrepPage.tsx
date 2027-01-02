import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Crown, Headphones, Lock, Mic, MicOff, PenLine, Play, RotateCcw,
  Square, Timer, Trophy, Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* IELTS Preparation: Listening + Reading mock tests, Writing with
   timer and AI band feedback, Speaking oral exam (examiner voice +
   microphone answer + AI feedback), band score calculator.
   AI parts use the same free AI brain; Premium accounts only. */

const BRAIN = 'https://n8n-f2ty.srv1670697.hstgr.cloud/webhook/ai-study-international';
async function askBrain(question: string, subject = 'IELTS'): Promise<string> {
  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), 150000);
  try {
    const res = await fetch(BRAIN, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, subject, hasImage: false }), signal: ctrl.signal,
    });
    if (!res.ok) throw new Error('bad');
    const j = await res.json();
    const a = typeof j.answer === 'string' ? j.answer : '';
    if (!a) throw new Error('empty');
    return a;
  } finally { window.clearTimeout(t); }
}

interface Mcq { q: string; options: string[]; answer: string }
function parseTest(text: string): { passage: string; questions: Mcq[] } {
  const [passagePart, rest] = text.split(/QUESTIONS:/i);
  const questions: Mcq[] = [];
  const blocks = (rest || '').split(/\n(?=\d+[.)]\s)/);
  for (const b of blocks) {
    const qm = b.match(/^\d+[.)]\s*(.+)/);
    if (!qm) continue;
    const options = [...b.matchAll(/^[A-D][.)]\s*(.+)$/gm)].map((m) => m[1].trim());
    const am = b.match(/ANSWER:\s*([A-D])/i);
    if (options.length >= 2 && am) questions.push({ q: qm[1].trim(), options, answer: am[1].toUpperCase() });
  }
  const clean = (x: string) => x.replace(/\*\*/g, '').replace(/^#{1,3}\s/gm, '').trim();
  return { passage: clean((passagePart || '').replace(/^PASSAGE:\s*/i, '')), questions: questions.map((q) => ({ ...q, q: clean(q.q), options: q.options.map(clean) })) };
}

const WRITING_PROMPTS = [
  { task: 'Task 2', minutes: 40, min: 250, prompt: 'Some people believe university education should be free for all students. To what extent do you agree or disagree?' },
  { task: 'Task 2', minutes: 40, min: 250, prompt: 'Technology has made it easier for people to work from home. Do the advantages outweigh the disadvantages?' },
  { task: 'Task 2', minutes: 40, min: 250, prompt: 'In many countries, plastic containers have become more common than ever and are causing environmental problems. What are the causes and what solutions can you suggest?' },
  { task: 'Task 1', minutes: 20, min: 150, prompt: 'The chart below shows the percentage of households in owned and rented accommodation in England and Wales between 1918 and 2011. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. (Describe the general trend from memory of a typical chart: renting fell from about 77% in 1918 to about 31% in 2011, owning rose in reverse.)' },
];
const SPEAKING = {
  'Part 1': ['Where are you from, and what do you like about your hometown?', 'Do you work or are you a student?', 'What do you usually do in your free time?', 'How often do you use the internet, and what for?'],
  'Part 2': ['Describe a skill you would like to learn. You should say: what the skill is, why you want to learn it, how you would learn it, and explain how it would help you.'],
  'Part 3': ['Why do some people learn new skills faster than others?', 'Should schools teach practical skills or academic subjects?', 'How has technology changed the way people learn?'],
};

const cardCls = 'rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card';
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text';
type Tab = 'listening' | 'reading' | 'writing' | 'speaking' | 'band';

export const IELTSPrepPage: React.FC = () => {
  const { user, authLoading, trackToolUsage } = useApp();
  const isPremium = user?.plan === 'premium' || user?.role === 'admin';
  const [tab, setTab] = useState<Tab>('listening');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  /* listening + reading */
  const [test, setTest] = useState<{ passage: string; questions: Mcq[] } | null>(null);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [playing, setPlaying] = useState(false);

  /* writing */
  const [promptIdx, setPromptIdx] = useState(0);
  const [essay, setEssay] = useState('');
  const [feedback, setFeedback] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef<number | null>(null);

  /* speaking */
  const [part, setPart] = useState<keyof typeof SPEAKING>('Part 1');
  const [qIdx, setQIdx] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [speakFeedback, setSpeakFeedback] = useState('');
  const recogRef = useRef<any>(null);

  /* band */
  const [bands, setBands] = useState({ listening: 6.5, reading: 6.5, writing: 6.0, speaking: 6.5 });
  const overall = useMemo(() => {
    const avg = (bands.listening + bands.reading + bands.writing + bands.speaking) / 4;
    const whole = Math.floor(avg); const frac = avg - whole;
    return frac < 0.25 ? whole : frac < 0.75 ? whole + 0.5 : whole + 1;
  }, [bands]);

  useEffect(() => () => { window.speechSynthesis?.cancel(); if (timerRef.current) window.clearInterval(timerRef.current); }, []);
  const words = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const score = test ? test.questions.filter((q, i) => picked[i] === q.answer).length : 0;

  const speak = (text: string) => {
    window.speechSynthesis?.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.rate = 0.95;
    u.onend = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis?.speak(u);
  };

  const makeTest = async (kind: 'listening' | 'reading') => {
    setBusy(kind); setError(''); setTest(null); setPicked({}); setChecked(false); setShowTranscript(false);
    trackToolUsage(`IELTS ${kind}`);
    try {
      const q = kind === 'listening'
        ? 'Create an IELTS Listening practice test. First write a natural spoken conversation/transcript of about 220 words (two speakers, everyday topic like booking a course). Then exactly 5 MCQ questions about details in it. Use EXACTLY this format and nothing else:\nPASSAGE:\n<transcript>\nQUESTIONS:\n1. <question>\nA. <option>\nB. <option>\nC. <option>\nD. <option>\nANSWER: <letter>\n(repeat for 2-5)'
        : 'Create an IELTS Reading practice test. First write an academic passage of about 300 words on a science/history topic. Then exactly 5 MCQ questions about it. Use EXACTLY this format and nothing else:\nPASSAGE:\n<passage>\nQUESTIONS:\n1. <question>\nA. <option>\nB. <option>\nC. <option>\nD. <option>\nANSWER: <letter>\n(repeat for 2-5)';
      let parsed = parseTest(await askBrain(q));
      if (parsed.questions.length < 3) parsed = parseTest(await askBrain(q)); // one auto-retry
      if (!parsed.questions.length) throw new Error('parse');
      setTest(parsed);
      startTimer(10); // 10-minute exam timer
    } catch { setError('Could not create the test — please try again.'); }
    finally { setBusy(''); }
  };

  const startTimer = (minutes: number) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setSecondsLeft(minutes * 60);
    timerRef.current = window.setInterval(() => setSecondsLeft((s) => {
      if (s <= 1) { if (timerRef.current) window.clearInterval(timerRef.current); return 0; }
      return s - 1;
    }), 1000);
  };

  const checkWriting = async () => {
    setBusy('writing'); setError(''); setFeedback('');
    trackToolUsage('IELTS Writing');
    try {
      setFeedback(await askBrain(
        `You are an IELTS examiner. Assess this ${WRITING_PROMPTS[promptIdx].task} essay for the prompt: "${WRITING_PROMPTS[promptIdx].prompt}"\nGive: Overall Band, four criteria bands, main mistakes with corrections, and one improved paragraph. Be honest.\n\nESSAY (${words} words):\n${essay}`));
    } catch { setError('Could not get feedback — please try again.'); }
    finally { setBusy(''); }
  };

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setError('Microphone speech recognition is not supported in this browser. Use Chrome, or type your answer below.'); return; }
    if (listening) { recogRef.current?.stop(); setListening(false); return; }
    const r = new SR();
    r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
    r.onresult = (e: any) => {
      let text = '';
      for (const res of e.results) text += res[0].transcript + ' ';
      setTranscript(text.trim());
    };
    r.onerror = () => { setListening(false); setError('Microphone problem — allow microphone permission, or type your answer.'); };
    r.onend = () => setListening(false);
    recogRef.current = r; r.start(); setListening(true);
  };

  const checkSpeaking = async () => {
    setBusy('speaking'); setError(''); setSpeakFeedback('');
    trackToolUsage('IELTS Speaking');
    try {
      setSpeakFeedback(await askBrain(
        `You are an IELTS Speaking examiner. The candidate answered this ${part} question: "${SPEAKING[part][qIdx]}"\nTranscript of their spoken answer: "${transcript}"\nGive: estimated Speaking band, feedback on fluency, vocabulary and grammar with examples from the transcript, 3 better sentences they could say, and one tip. Note honestly that pronunciation cannot be judged from a transcript.`));
    } catch { setError('Could not get feedback — please try again.'); }
    finally { setBusy(''); }
  };

  const tabBtn = (id: Tab, label: string, Icon: React.ElementType) => (
    <button type="button" onClick={() => {
      if ((id === 'listening' || id === 'reading') && id !== tab) {
        // fresh exam per module: never carry the other module's test over
        setTest(null); setPicked({}); setChecked(false); setShowTranscript(false);
        window.speechSynthesis?.cancel(); setPlaying(false);
      }
      setTab(id); setError('');
    }}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext shadow-card hover:text-horizon-text'}`}>
      <Icon className="h-3.5 w-3.5" /> {label}
    </button>
  );
  const rich = (text: string) => text.split('\n').map((line, i) => {
    const t = line.trim(); if (!t) return <div key={i} className="h-2" />;
    const clean = t.replace(/^#{1,3}\s/, '').replace(/\*\*(.+?)\*\*/g, '$1');
    return /^#{1,3}\s/.test(t)
      ? <h3 key={i} className="mt-3 font-display text-base font-bold text-horizon-text">{clean}</h3>
      : <p key={i} className="text-sm leading-relaxed text-horizon-subtext">{clean}</p>;
  });

  return (
    <PageTransition>
      <SEO title="IELTS Preparation — Listening, Reading, Writing, Speaking Mock Tests"
        description="Free IELTS preparation with mock listening and reading tests, writing tasks with AI band feedback, speaking oral exam practice with microphone, and a band score calculator."
        path="/ielts-prep" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-horizon-text">IELTS <span className="ai-gradient-text">Preparation</span></h1>
            <p className="mt-1 text-sm text-horizon-subtext">Mock tests for all 4 modules — Listening, Reading, Writing and Speaking oral exam.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
            <Crown className="h-4 w-4" /> {isPremium ? 'PREMIUM ACTIVE' : 'PREMIUM'}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {tabBtn('listening', '🎧 Listening', Headphones)}
          {tabBtn('reading', '📖 Reading', BookOpen)}
          {tabBtn('writing', '✍️ Writing', PenLine)}
          {tabBtn('speaking', '🎤 Speaking (Oral)', Mic)}
          {tabBtn('band', '🏆 Band Calculator', Trophy)}
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-xs font-semibold text-red-600">{error}</p>}

        {!authLoading && !isPremium && tab !== 'band' ? (
          <div className="ai-gradient-bg mt-6 rounded-3xl p-8 text-center text-white shadow-lg shadow-violet-500/30">
            <Lock className="mx-auto h-10 w-10" />
            <h2 className="mt-3 font-display text-2xl font-extrabold">IELTS mock tests are Premium</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/85">
              {user ? 'Your account is Free. Premium payment is not live yet, so there is nothing to buy right now.'
                : 'Log in first. IELTS mock tests unlock with a Premium account. Payment is not live yet.'}
            </p>
            {!user && <Link to="/auth" className="mt-4 inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-violet-700">Log In / Sign Up</Link>}
            <p className="mt-3 text-xs text-white/85">The Band Calculator tab is free for everyone.</p>
          </div>
        ) : (
          <>
            {(tab === 'listening' || tab === 'reading') && (
              <div className={`${cardCls} mt-6`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-horizon-text">
                    {tab === 'listening' ? '🎧 Listening Mock Test' : '📖 Reading Mock Test'}
                  </h2>
                  <button type="button" disabled={!!busy} onClick={() => makeTest(tab)}
                    className="ai-gradient-bg rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
                    {busy === tab ? 'Creating test…' : test ? 'New Test' : 'Start Mock Test'}
                  </button>
                </div>
                {busy === tab && (
                  <div className="mt-5 rounded-2xl bg-horizon-muted/60 p-6 text-center">
                    <div className="ai-gradient-bg mx-auto h-10 w-10 animate-spin rounded-full" style={{ mask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), #000 0)', WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), #000 0)' }} />
                    <p className="mt-3 text-sm font-bold text-horizon-text">Examiner is preparing your {tab} test…</p>
                    <p className="mt-1 text-xs text-horizon-subtext">This usually takes 5–15 seconds. Please wait, do not close the page.</p>
                  </div>
                )}
                {!test && !busy && (
                  <p className="mt-3 text-sm text-horizon-subtext">
                    {tab === 'listening'
                      ? 'A new listening test is created for you. Press play, listen carefully (you can replay), then answer 5 questions.'
                      : 'A new academic passage with 5 questions is created for you. Read carefully, then answer.'}
                  </p>
                )}
                {test && (
                  <>
                    {tab === 'listening' ? (
                      <div className="mt-4 rounded-2xl bg-horizon-muted/60 p-4">
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => playing ? (window.speechSynthesis?.cancel(), setPlaying(false)) : speak(test.passage)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-horizon-primary px-4 py-2 text-xs font-bold text-white">
                            {playing ? <><Square className="h-3.5 w-3.5" /> Stop</> : <><Play className="h-3.5 w-3.5" /> Play Listening</>}
                          </button>
                          <button type="button" onClick={() => setShowTranscript((v) => !v)}
                            className="rounded-xl border border-horizon-border px-4 py-2 text-xs font-semibold text-horizon-text">
                            {showTranscript ? 'Hide Transcript' : 'Show Transcript'}
                          </button>
                        </div>
                        {showTranscript && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-horizon-subtext">{test.passage}</p>}
                      </div>
                    ) : (
                      <div className="mt-4 max-h-72 overflow-y-auto rounded-2xl bg-horizon-muted/60 p-4">
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-horizon-text">{test.passage}</p>
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-bold text-horizon-subtext">
                      <span>Answered {Object.keys(picked).length}/{test.questions.length}</span>
                      <div className="h-2 min-w-28 flex-1 overflow-hidden rounded-full bg-horizon-muted">
                        <div className="ai-gradient-bg h-full rounded-full transition-all" style={{ width: `${(Object.keys(picked).length / test.questions.length) * 100}%` }} />
                      </div>
                      {secondsLeft > 0 && !checked && (
                        <span className={`inline-flex items-center gap-1 font-display text-base font-extrabold ${secondsLeft < 60 ? 'text-red-500' : 'text-violet-600'}`}>
                          <Timer className="h-4 w-4" /> {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
                        </span>
                      )}
                    </div>
                    <div className="mt-4 space-y-4">
                      {test.questions.map((q, i) => (
                        <div key={i} className="rounded-2xl border border-horizon-border p-4">
                          <p className="text-sm font-bold text-horizon-text">{i + 1}. {q.q}</p>
                          <div className="mt-2 grid gap-2 sm:grid-cols-2">
                            {q.options.map((opt, j) => {
                              const letter = 'ABCD'[j];
                              const state = checked
                                ? letter === q.answer ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                  : picked[i] === letter ? 'border-red-500 bg-red-500/10 text-red-600' : 'border-horizon-border text-horizon-subtext'
                                : picked[i] === letter ? 'border-violet-500 bg-violet-500/10 text-horizon-text' : 'border-horizon-border text-horizon-subtext';
                              return (
                                <button key={letter} type="button" disabled={checked}
                                  onClick={() => setPicked((p) => ({ ...p, [i]: letter }))}
                                  className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${state}`}>
                                  {letter}. {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                    {!checked ? (
                      <button type="button" disabled={Object.keys(picked).length < test.questions.length}
                        onClick={() => setChecked(true)}
                        className="ai-gradient-bg mt-5 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
                        Check Answers ({Object.keys(picked).length}/{test.questions.length})
                      </button>
                    ) : (
                      <p className="mt-5 rounded-2xl bg-horizon-muted/60 p-4 text-center font-display text-lg font-extrabold text-horizon-text">
                        🏆 Score: {score}/{test.questions.length}
                        <span className="block text-xs font-semibold text-horizon-subtext">
                          {score === test.questions.length ? 'Perfect! Try a new test.' : 'Green = correct answer. Try a new test to improve.'}
                          <span className="mt-1 block">Estimated {tab} band from this mini test: <strong className="text-violet-600">{(4 + (score / test.questions.length) * 5).toFixed(1)}</strong> (practice estimate only)</span>
                        </span>
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            {tab === 'writing' && (
              <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
                <div className={cardCls}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-horizon-text">✍️ Writing {WRITING_PROMPTS[promptIdx].task}</h2>
                    <button type="button" onClick={() => { setPromptIdx((promptIdx + 1) % WRITING_PROMPTS.length); setFeedback(''); }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-violet-600"><RotateCcw className="h-3.5 w-3.5" /> New Prompt</button>
                  </div>
                  <p className="mt-3 rounded-2xl bg-horizon-muted/60 p-4 text-sm font-semibold leading-relaxed text-horizon-text">
                    {WRITING_PROMPTS[promptIdx].prompt}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-horizon-subtext">
                    <span>Minimum {WRITING_PROMPTS[promptIdx].min} words • You: <strong className={words >= WRITING_PROMPTS[promptIdx].min ? 'text-emerald-600' : 'text-amber-600'}>{words}</strong></span>
                    <button type="button" onClick={() => startTimer(WRITING_PROMPTS[promptIdx].minutes)}
                      className="inline-flex items-center gap-1 rounded-lg border border-horizon-border px-2.5 py-1.5 text-horizon-text">
                      <Timer className="h-3.5 w-3.5" /> Start {WRITING_PROMPTS[promptIdx].minutes} min timer
                    </button>
                    {secondsLeft > 0 && <span className="font-display text-base font-extrabold text-violet-600">
                      {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</span>}
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-horizon-muted">
                    <div className={`h-full rounded-full transition-all ${words >= WRITING_PROMPTS[promptIdx].min ? 'bg-emerald-500' : 'ai-gradient-bg'}`} style={{ width: `${Math.min(100, (words / WRITING_PROMPTS[promptIdx].min) * 100)}%` }} />
                  </div>
                  <textarea rows={12} value={essay} onChange={(e) => setEssay(e.target.value)}
                    placeholder="Write your essay here…" className={`${inputCls} mt-3 leading-relaxed`} />
                  <button type="button" disabled={!!busy || words < 30} onClick={checkWriting}
                    className="ai-gradient-bg mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
                    {busy === 'writing' ? 'Examiner is checking…' : 'Get AI Band Feedback'}
                  </button>
                </div>
                <div className={cardCls}>
                  <h2 className="font-display text-base font-bold text-horizon-text">Examiner Feedback</h2>
                  {feedback ? <div className="mt-2 max-h-[560px] overflow-y-auto pr-1">{rich(feedback)}</div>
                    : <p className="mt-3 text-sm text-horizon-subtext">Write your essay, then tap Get AI Band Feedback. You will get an overall band, four criteria bands, corrections and an improved paragraph.</p>}
                </div>
              </div>
            )}

            {tab === 'speaking' && (
              <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
                <div className={cardCls}>
                  <h2 className="font-display text-lg font-bold text-horizon-text">🎤 Speaking Oral Exam</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(Object.keys(SPEAKING) as (keyof typeof SPEAKING)[]).map((p) => (
                      <button key={p} type="button" onClick={() => { setPart(p); setQIdx(0); setSpeakFeedback(''); }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${part === p ? 'ai-gradient-bg text-white' : 'bg-horizon-muted text-horizon-subtext'}`}>{p}</button>
                    ))}
                  </div>
                  <p className="mt-4 rounded-2xl bg-horizon-muted/60 p-4 text-base font-bold leading-relaxed text-horizon-text">
                    {SPEAKING[part][qIdx]}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => speak(SPEAKING[part][qIdx])}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-4 py-2 text-xs font-bold text-horizon-text">
                      <Volume2 className="h-4 w-4" /> Hear Examiner
                    </button>
                    <button type="button" onClick={() => { setQIdx((qIdx + 1) % SPEAKING[part].length); setTranscript(''); setSpeakFeedback(''); }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-4 py-2 text-xs font-bold text-horizon-text">
                      <RotateCcw className="h-4 w-4" /> Next Question
                    </button>
                  </div>
                  <button type="button" onClick={toggleMic}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-sm font-bold text-white shadow-md ${listening ? 'animate-pulse bg-red-500 shadow-red-500/30' : 'ai-gradient-bg shadow-violet-500/30'}`}>
                    {listening ? <><MicOff className="h-5 w-5" /> Stop — Listening… speak now</> : <><Mic className="h-5 w-5" /> Start Speaking (Microphone)</>}
                  </button>
                  <textarea rows={5} value={transcript} onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Your spoken words will appear here. You can also type your answer."
                    className={`${inputCls} mt-3 leading-relaxed`} />
                  <p className="mt-2 text-xs font-semibold text-horizon-subtext">
                    Your answer: {transcript.trim() ? transcript.trim().split(/\s+/).length : 0} words
                    {transcript.trim().split(/\s+/).filter(Boolean).length < 10 ? ' — speak or type at least 10 words, then get feedback.' : ' — ready for feedback.'}
                  </p>
                  <button type="button" disabled={!!busy || transcript.trim().split(/\s+/).filter(Boolean).length < 10} onClick={checkSpeaking}
                    className="ai-gradient-bg mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
                    {busy === 'speaking' ? 'Examiner is checking…' : 'Get Speaking Band Feedback'}
                  </button>
                </div>
                <div className={cardCls}>
                  <h2 className="font-display text-base font-bold text-horizon-text">Examiner Feedback</h2>
                  {speakFeedback ? <div className="mt-2 max-h-[560px] overflow-y-auto pr-1">{rich(speakFeedback)}</div>
                    : <p className="mt-3 text-sm text-horizon-subtext">Hear the examiner question, answer by microphone like a real oral exam, then get your estimated band with fluency, vocabulary and grammar feedback.</p>}
                </div>
              </div>
            )}

            {tab === 'band' && (
              <div className={`${cardCls} mt-6`}>
                <h2 className="font-display text-lg font-bold text-horizon-text">🏆 Overall Band Calculator</h2>
                <p className="mt-1 text-sm text-horizon-subtext">Move each module score. Overall band uses the official IELTS rounding rule.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {(Object.keys(bands) as (keyof typeof bands)[]).map((k) => (
                    <div key={k} className="rounded-2xl bg-horizon-muted/60 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide text-horizon-subtext">{k}</span>
                        <strong className="font-display text-xl font-extrabold text-horizon-text">{bands[k].toFixed(1)}</strong>
                      </div>
                      <input type="range" min={3} max={9} step={0.5} value={bands[k]}
                        onChange={(e) => setBands((b) => ({ ...b, [k]: +e.target.value }))}
                        className="mt-2 w-full accent-violet-600" aria-label={`${k} band`} />
                    </div>
                  ))}
                </div>
                <p className="ai-gradient-bg mt-5 rounded-2xl p-5 text-center font-display text-2xl font-extrabold text-white">
                  Overall Band: {overall.toFixed(1)}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </PageTransition>
  );
};
