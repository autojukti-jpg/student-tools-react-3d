import React, { useState } from 'react';
import { BookOpen, FileUp, Layers, ListChecks, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

type AiMode = 'tutor' | 'summary' | 'notes' | 'flashcards' | 'quiz' | 'plan';

export const AIStudyPage: React.FC = () => {
  const { user, trackToolUsage } = useApp();
  const [mode, setMode] = useState<AiMode>('tutor');
  const [subject, setSubject] = useState('Computer Science / IELTS');
  const [inputText, setInputText] = useState('');
  const [output, setOutput] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      const text = await file.text();
      setInputText(text.slice(0, 8000));
    } else {
      setInputText(
        'Could not read text from this file — upload a .txt/.md file, or paste the text below.'
      );
    }
  };

  const isPremium = user?.plan === 'premium' || user?.role === 'admin';

  const handleGenerate = async () => {
    if (!inputText.trim() || loading) return;
    if (!user) {
      setOutput('Log in first to use AI Study.');
      return;
    }
    if (!isPremium) {
      setOutput(
        'AI Study Assistant is for Premium (Paid) accounts. Your account is Free — Premium will be available when payment goes live. Do not send money now.'
      );
      return;
    }
    setLoading(true);
    setOutput('');
    trackToolUsage('AI Study Assistant');
    const modeInstruction: Record<AiMode, string> = {
      tutor: 'Explain this topic step by step in simple English, with examples.',
      summary: 'Summarize the text below, with the key points listed separately.',
      notes: 'Make organized exam notes from the text below.',
      flashcards: 'Make question-answer flashcards from the text below.',
      quiz: 'Make an MCQ practice quiz from the text below, with answers at the end.',
      plan: 'Make a 7-day study plan for this topic.',
    };
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 120000);
      const res = await fetch(
        'https://n8n-f2ty.srv1670697.hstgr.cloud/webhook/ai-study-assistant',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            level: 'BSc',
            question: `${modeInstruction[mode]}

${inputText.trim()}`,
            subject,
            chapter: '',
            wantInfographic: false,
            hasImage: false,
            imageBase64: '',
            imageMime: '',
            systemPrompt:
              'You are AI Study Assistant for Bangladeshi students. Answer in simple Bangla with English terms where needed. Use Markdown headings and lists. Never invent facts, page numbers or board questions. If unsure, say so plainly.',
          }),
          signal: ctrl.signal,
        }
      );
      window.clearTimeout(timer);
      if (!res.ok) throw new Error('bad');
      const j = await res.json();
      const a = typeof j === 'string' ? JSON.parse(j) : j.answer || j;
      const text = [a.title, a.markdown].filter(Boolean).join('\n\n');
      if (!text) throw new Error('shape');
      setOutput(text);
    } catch {
      setOutput('Could not get an answer — check your internet and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <SEO
        title="AI Study Assistant"
        description="AI Study Tutor, PDF summarizer, notes generator, flashcards, quiz generator, and study plan builder with secure backend API integration."
        path="/ai-study"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-horizon-text">
              AI Study Assistant
            </h1>
            <p className="mt-1 text-sm text-horizon-subtext">
              Plan: <strong className="uppercase text-horizon-primary">{user?.plan || 'free'}</strong> • Active on Premium accounts
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'tutor', label: 'AI Study Tutor', icon: Sparkles },
            { id: 'summary', label: 'PDF / Doc Summarizer', icon: FileUp },
            { id: 'notes', label: 'Notes Generator', icon: BookOpen },
            { id: 'flashcards', label: 'Flashcards', icon: Layers },
            { id: 'quiz', label: 'Quiz Generator', icon: ListChecks },
            { id: 'plan', label: 'Study Plan', icon: BookOpen },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id as AiMode)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  mode === m.id
                    ? 'bg-horizon-indigo text-white'
                    : 'bg-horizon-surface text-horizon-subtext hover:bg-horizon-muted'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {m.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <div className="grid gap-3">
              <div>
                <label className="block text-xs font-medium text-horizon-subtext">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-horizon-subtext">
                Upload Study Notes (.txt, .md)
              </label>
              <input
                type="file"
                accept=".txt,.md"
                onChange={handleFileUpload}
                className="mt-1 block w-full text-xs text-horizon-subtext file:mr-3 file:rounded-lg file:border-0 file:bg-horizon-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-horizon-primary"
              />
            </div>

            <textarea
              rows={8}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste lecture notes, a difficult topic, or document text..."
              className="mt-4 w-full rounded-xl border border-horizon-border bg-horizon-bg p-3 text-xs leading-relaxed text-horizon-text"
            />

            {!user && (
              <p className="mt-4 text-xs text-horizon-subtext">
                <Link to="/auth" className="font-semibold text-horizon-primary hover:underline">
                  Log in
                </Link>{' '}
                to use this.
              </p>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={handleGenerate}
              className="mt-4 w-full rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? 'Generating...' : 'Generate Study Output'}
            </button>
          </div>

          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-horizon-text">
              Workspace Output
            </h2>
            {output ? (
              <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-horizon-muted p-4 font-sans text-xs leading-relaxed text-horizon-text">
                {output}
              </pre>
            ) : (
              <div className="mt-8 rounded-xl border border-dashed border-horizon-border p-8 text-center text-xs text-horizon-subtext">
                Enter a topic or upload study notes on the left to generate structured output.
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
