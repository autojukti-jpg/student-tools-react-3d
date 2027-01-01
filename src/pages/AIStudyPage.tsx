import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, CalendarRange, Copy, Crown, Download, FileUp, ImagePlus, Layers,
  Lightbulb, ListChecks, Lock, PenLine, RotateCcw, Sigma, Sparkles, Trash2, X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* AI Study Assistant for international students (Premium).
   Real answers from the existing study backend — never fake output.
   Free/guest users see an honest lock; payment is not live yet. */

type AiMode = 'tutor' | 'simple' | 'summary' | 'notes' | 'flashcards' | 'quiz' | 'plan' | 'ielts';
const MODES: { id: AiMode; label: string; icon: React.ElementType; hint: string; example: string }[] = [
  { id: 'tutor', label: 'AI Tutor', icon: Sparkles, hint: 'Explain any topic step by step', example: 'Explain photosynthesis step by step with a real-life example' },
  { id: 'simple', label: 'Explain Simply', icon: Lightbulb, hint: 'Hard topic in very easy words', example: 'Explain quantum computing like I am 12 years old' },
  { id: 'summary', label: 'Summarizer', icon: FileUp, hint: 'Long text → key points', example: 'Paste a long article or lecture text here to summarize it…' },
  { id: 'notes', label: 'Exam Notes', icon: BookOpen, hint: 'Organized revision notes', example: 'Make exam notes on the causes of World War I' },
  { id: 'flashcards', label: 'Flashcards', icon: Layers, hint: 'Question-answer cards you can flip', example: 'Make flashcards for basic Spanish vocabulary for travel' },
  { id: 'quiz', label: 'Quiz Maker', icon: ListChecks, hint: 'MCQ practice with answers', example: 'Make a 10-question MCQ quiz on human anatomy' },
  { id: 'plan', label: 'Study Plan', icon: CalendarRange, hint: 'Day-by-day study schedule', example: 'Make a 14-day study plan to learn Python from zero, 2 hours a day' },
  { id: 'ielts', label: 'IELTS Writing', icon: PenLine, hint: 'Band feedback on your essay', example: 'Paste your IELTS Writing Task 2 essay here for band feedback…' },
];
const LEVELS = ['High School', 'Undergraduate', 'Masters', 'PhD', 'IELTS / TOEFL'];
const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English / IELTS', 'History', 'Business', 'Medicine', 'Engineering'];

const INSTRUCTIONS: Record<AiMode, string> = {
  tutor: 'MODE: AI TUTOR. Teach the topic below step by step like a patient teacher: start with a one-line idea, then numbered steps with examples, then a short recap and one practice question. Do not ask the student for more text; teach from what is given.',
  simple: 'MODE: EXPLAIN SIMPLY. Explain the topic below in very simple words with one real-life analogy, as if teaching a 12-year-old. Short sentences. No jargon without explaining it.',
  summary: 'MODE: SUMMARIZER. Summarize ONLY the text below: first a 3-line summary, then "Key Points" bullet list, then "Important Terms" if any. Do not add information that is not in the text.',
  notes: 'MODE: EXAM NOTES. Turn the topic/text below into revision notes: headings, bullet points, definitions/formulas in bold, a "Remember This" box, and 5 likely exam questions with short answers.',
  flashcards: 'MODE: FLASHCARDS. Make exactly 10 flashcards from the topic/text below. Format each card exactly as:\nQ: question\nA: answer\nOne blank line between cards. No numbering, no introduction, nothing else.',
  quiz: 'MODE: QUIZ MAKER. Make exactly 10 MCQ questions from the topic/text below, options A-D each. Do not mark answers inside the questions. At the very end add heading "Answer Key" with 1-A, 2-B style answers and one-line reasons.',
  plan: 'MODE: STUDY PLAN. Make a realistic day-by-day study plan for the goal below: a table or list by day with topic, practice task and time, plus revision days and a final self-test. Start from Day 1.',
  ielts: 'MODE: IELTS WRITING EXAMINER. Assess the essay below: overall band, four criteria bands (Task Response, Coherence and Cohesion, Lexical Resource, Grammar), main mistakes with corrections, and one improved paragraph. Be honest, never inflate. If the text is too short to assess, say exactly what is missing and give a model paragraph on a common IELTS topic instead of only asking for more text.',
};

interface HistoryItem { id: string; mode: AiMode; subject: string; level: string; input: string; output: string; at: string }

const renderRich = (text: string) => text.split('\n').map((line, i) => {
  const bold = (s: string) => s.split(/(\*\*.+?\*\*|\*[^*]+?\*)/g).map((part, j) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={j} className="text-horizon-text">{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2)
      return <em key={j}>{part.slice(1, -1)}</em>;
    return <span key={j}>{part}</span>;
  });
  const t = line.trim();
  if (!t) return <div key={i} className="h-2" />;
  if (/^#{1,3}\s/.test(t)) return <h3 key={i} className="mt-4 font-display text-base font-bold text-horizon-text">{bold(t.replace(/^#{1,3}\s/, ''))}</h3>;
  if (/^[-*•]\s/.test(t)) return <p key={i} className="ml-4 text-sm leading-relaxed text-horizon-subtext">• {bold(t.replace(/^[-*•]\s/, ''))}</p>;
  if (/^\d+[.)]\s/.test(t)) return <p key={i} className="ml-4 text-sm leading-relaxed text-horizon-subtext">{bold(t)}</p>;
  return <p key={i} className="text-sm leading-relaxed text-horizon-subtext">{bold(t)}</p>;
});

export const AIStudyPage: React.FC = () => {
  const { user, authLoading, trackToolUsage } = useApp();
  const [mode, setMode] = useState<AiMode>('tutor');
  const [level, setLevel] = useState('Undergraduate');
  const [subject, setSubject] = useState('Computer Science');
  const [inputText, setInputText] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [image, setImage] = useState<{ base64: string; mime: string; name: string } | null>(null);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('st_ai_history') || '[]'); } catch { return []; }
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);

  const isPremium = user?.plan === 'premium' || user?.role === 'admin';
  const activeMode = MODES.find((m) => m.id === mode)!;

  useEffect(() => { localStorage.setItem('st_ai_history', JSON.stringify(history.slice(0, 20))); }, [history]);

  const cards = useMemo(() => {
    if (mode !== 'flashcards' || !output) return [];
    const pairs: { q: string; a: string }[] = [];
    const re = /Q:\s*(.+?)\nA:\s*([\s\S]+?)(?=\n\s*\nQ:|\s*$)/g;
    let m; while ((m = re.exec(output)) !== null) pairs.push({ q: m[1].trim(), a: m[2].trim() });
    return pairs;
  }, [mode, output]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.type === 'text/plain' || /\.(md|txt)$/i.test(f.name)) setInputText((await f.text()).slice(0, 12000));
    else setError('Only .txt / .md files can be read. For a photo of a question, use the image button.');
  };
  const onImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
    if (f.size > 4_000_000) { setError('Image is too large — please use one under 4 MB.'); return; }
    const r = new FileReader();
    r.onload = () => setImage({ base64: String(r.result).split(',')[1] || '', mime: f.type, name: f.name });
    r.readAsDataURL(f);
  };

  const generate = async () => {
    if ((!inputText.trim() && !image) || loading || !isPremium) return;
    setLoading(true); setError(''); setOutput(''); setFlipped({});
    trackToolUsage('AI Study Assistant');
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 150000);
      const res = await fetch('https://n8n-f2ty.srv1670697.hstgr.cloud/webhook/ai-study-international', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `${INSTRUCTIONS[mode]}\nStudent level: ${level}. Subject: ${subject}.\n\n${inputText.trim() || 'Please read the attached image and help with it.'}`,
          subject,
          hasImage: !!image, imageBase64: image?.base64 || '', imageMime: image?.mime || '',
        }),
        signal: ctrl.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) throw new Error('bad');
      const j = await res.json();
      let a: any = typeof j === 'string' ? j : j.answer ?? j;
      if (typeof a === 'string') {
        try { a = JSON.parse(a); } catch { a = { markdown: a }; }
      }
      const text = typeof a === 'string' ? a
        : [a.title, a.markdown || a.text || a.solution || a.answer].filter(Boolean).join('\n\n');
      if (!text) throw new Error('shape');
      setOutput(text);
      setHistory((h) => [{ id: `ai-${Date.now()}`, mode, subject, level, input: inputText.slice(0, 300), output: text, at: new Date().toLocaleString() }, ...h].slice(0, 20));
    } catch {
      setError('Could not get an answer — check your internet and tap Generate again. No fake answer is shown.');
    } finally { setLoading(false); }
  };

  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `ai-study-${mode}.txt`; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <PageTransition>
      <SEO title="AI Study Assistant — Tutor, Notes, Flashcards, Quiz"
        description="Premium AI study assistant for international students: step-by-step tutor, simple explanations, summaries, exam notes, flashcards, quizzes, study plans and IELTS writing feedback."
        path="/ai-study" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-horizon-text">
              AI Study <span className="ai-gradient-text">Assistant</span>
            </h1>
            <p className="mt-1 text-sm text-horizon-subtext">
              {authLoading ? 'Loading…' : isPremium
                ? '✅ Premium active — ask in your own language; the answer comes back in the same language.'
                : 'A Premium feature for international students.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
            <Crown className="h-4 w-4" /> {isPremium ? 'PREMIUM ACTIVE' : 'PREMIUM'}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button key={m.id} type="button" onClick={() => { setMode(m.id); setOutput(''); setError(''); }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${mode === m.id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext shadow-card hover:text-horizon-text'}`}>
                <Icon className="h-3.5 w-3.5" /> {m.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-horizon-subtext">{activeMode.hint}</p>

        {!authLoading && !isPremium ? (
          <div className="mt-6 overflow-hidden rounded-3xl border border-horizon-border bg-horizon-surface shadow-card">
            <div className="ai-gradient-bg p-8 text-center text-white">
              <Lock className="mx-auto h-10 w-10" />
              <h2 className="mt-3 font-display text-2xl font-extrabold">AI Study is Premium</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-white/85">
                {user
                  ? 'Your account is Free. Premium payment is not live yet, so there is nothing to buy right now — please do not send money to anyone.'
                  : 'Log in first. AI Study then unlocks with a Premium account. Payment is not live yet, so there is nothing to buy right now.'}
              </p>
              {!user && (
                <Link to="/auth" className="mt-4 inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-violet-700">
                  Log In / Sign Up
                </Link>
              )}
            </div>
            <div className="grid gap-3 p-6 sm:grid-cols-2 lg:grid-cols-4">
              {MODES.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.id} className="rounded-2xl bg-horizon-muted/60 p-4">
                    <Icon className="h-5 w-5 text-violet-500" />
                    <p className="mt-2 text-sm font-bold text-horizon-text">{m.label}</p>
                    <p className="text-xs text-horizon-subtext">{m.hint}</p>
                  </div>
                );
              })}
            </div>
            <p className="px-6 pb-6 text-center text-xs text-horizon-subtext">
              Everything else on Student Tools — calculators, scholarships, CV builder — stays free.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-horizon-subtext">Your Level</span>
                  <select className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text"
                    value={level} onChange={(e) => setLevel(e.target.value)}>
                    {LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-horizon-subtext">Subject</span>
                  <select className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text"
                    value={subject} onChange={(e) => setSubject(e.target.value)}>
                    {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <textarea rows={9} value={inputText} onChange={(e) => setInputText(e.target.value)}
                placeholder={activeMode.example}
                className="mt-4 w-full rounded-xl border border-horizon-border bg-horizon-bg p-3 text-sm leading-relaxed text-horizon-text" />
              <div className="mt-1 flex items-center justify-between text-[11px] text-horizon-subtext">
                <button type="button" className="font-semibold text-violet-600 hover:underline"
                  onClick={() => setInputText(activeMode.example)}>Use example</button>
                <span>{inputText.length} characters</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <input ref={fileRef} type="file" accept=".txt,.md" className="hidden" onChange={onFile} />
                <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={onImage} />
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3.5 py-2 text-xs font-semibold text-horizon-text">
                  <FileUp className="h-4 w-4" /> Upload Notes (.txt/.md)
                </button>
                <button type="button" onClick={() => imgRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3.5 py-2 text-xs font-semibold text-horizon-text">
                  <ImagePlus className="h-4 w-4" /> Photo of Question
                </button>
                {image && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-700 dark:text-violet-300">
                    🖼️ {image.name.slice(0, 24)}
                    <button type="button" aria-label="Remove image" onClick={() => setImage(null)}><X className="h-3.5 w-3.5" /></button>
                  </span>
                )}
              </div>

              {error && <p className="mt-3 rounded-xl bg-red-500/10 p-3 text-xs font-semibold text-red-600">{error}</p>}
              <button type="button" disabled={loading || (!inputText.trim() && !image)} onClick={generate}
                className="ai-gradient-bg mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold text-white shadow-md shadow-violet-500/30 disabled:opacity-50">
                {loading ? 'Thinking… this can take up to a minute' : `Generate — ${activeMode.label}`}
              </button>
              <p className="mt-2 text-center text-[11px] text-horizon-subtext">
                AI can make mistakes. Always check important answers with your teacher or textbook.
              </p>
            </div>

            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-horizon-text">Answer</h2>
                {output && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { void navigator.clipboard?.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                      className="inline-flex items-center gap-1 rounded-lg border border-horizon-border px-2.5 py-1.5 text-[11px] font-semibold text-horizon-text">
                      <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button type="button" onClick={download}
                      className="inline-flex items-center gap-1 rounded-lg border border-horizon-border px-2.5 py-1.5 text-[11px] font-semibold text-horizon-text">
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                  </div>
                )}
              </div>
              {loading ? (
                <div className="mt-8 space-y-3" aria-label="Loading answer">
                  {[90, 70, 80, 55].map((w) => (
                    <div key={w} className="h-3.5 animate-pulse rounded-full bg-horizon-muted" style={{ width: `${w}%` }} />
                  ))}
                  <p className="pt-2 text-xs text-horizon-subtext">Reading your question and writing the answer…</p>
                </div>
              ) : cards.length ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {cards.map((c, i) => (
                    <button key={i} type="button" onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
                      className={`min-h-[120px] rounded-2xl p-4 text-left shadow-card transition-all ${flipped[i] ? 'ai-gradient-bg text-white' : 'bg-horizon-muted/70 text-horizon-text'}`}>
                      <p className="text-[10px] font-bold uppercase tracking-wide opacity-70">{flipped[i] ? 'Answer — tap to flip back' : `Card ${i + 1} — tap to flip`}</p>
                      <p className="mt-2 text-sm font-semibold leading-relaxed">{flipped[i] ? c.a : c.q}</p>
                    </button>
                  ))}
                </div>
              ) : output ? (
                <div className="mt-3 max-h-[560px] overflow-y-auto pr-1">{renderRich(output)}</div>
              ) : (
                <div className="mt-8 rounded-xl border border-dashed border-horizon-border p-8 text-center">
                  <Sigma className="mx-auto h-8 w-8 text-violet-400" />
                  <p className="mt-2 text-sm text-horizon-subtext">
                    Choose a mode, write your topic or paste your notes, then tap Generate.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {isPremium && history.length > 0 && (
          <div className="mt-6 rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-horizon-text">
                <RotateCcw className="h-4 w-4 text-violet-500" /> Recent Answers
              </h2>
              <button type="button" onClick={() => setHistory([])} className="text-xs font-semibold text-red-500">Clear history</button>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {history.map((h) => (
                <div key={h.id} className="flex items-center gap-2 rounded-xl bg-horizon-muted/60 px-4 py-3">
                  <button type="button" className="min-w-0 flex-1 text-left"
                    onClick={() => { setMode(h.mode); setOutput(h.output); setInputText(h.input); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    <p className="truncate text-xs font-bold text-horizon-text">{MODES.find((m) => m.id === h.mode)?.label} • {h.subject}</p>
                    <p className="truncate text-[11px] text-horizon-subtext">{h.input || 'Image question'} — {h.at}</p>
                  </button>
                  <button type="button" aria-label="Delete history item"
                    onClick={() => setHistory((x) => x.filter((y) => y.id !== h.id))} className="shrink-0 text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};
