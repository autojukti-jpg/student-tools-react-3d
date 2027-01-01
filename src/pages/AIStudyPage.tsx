import React, { useState } from 'react';
import { BookOpen, FileUp, Layers, ListChecks, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

type AiMode = 'tutor' | 'summary' | 'notes' | 'flashcards' | 'quiz' | 'plan';

export const AIStudyPage: React.FC = () => {
  const { user, trackToolUsage } = useApp();
  const [mode, setMode] = useState<AiMode>('tutor');
  const [subject, setSubject] = useState('Computer Science / IELTS');
  const [inputText, setInputText] = useState('');
  const [apiEndpoint, setApiEndpoint] = useState<string>(
    import.meta.env.VITE_AI_PROXY_URL || ''
  );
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
        `[Uploaded Document: ${file.name} (${Math.round(file.size / 1024)} KB)]\nPaste key excerpt or connect your server-side PDF parser endpoint to extract full text.`
      );
    }
  };

  const handleGenerate = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    trackToolUsage('AI Study Assistant');

    // If a secure backend AI proxy endpoint is configured, call it (no API keys in frontend).
    if (apiEndpoint.trim()) {
      try {
        const res = await fetch(apiEndpoint.trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode, subject, content: inputText }),
        });
        if (res.ok) {
          const data = await res.json();
          setOutput(data.result || JSON.stringify(data, null, 2));
          setLoading(false);
          return;
        }
      } catch {
        // Fall through to structured local study organizer notice
      }
    }

    // Structured local fallback when no backend proxy URL is connected yet
    const snippet = inputText.trim().slice(0, 260);
    const modeTemplates: Record<AiMode, string> = {
      tutor: `Subject: ${subject}\n\nStructured Explanation:\n1. Core Concept: Break down "${snippet}..." into definitions, cause-and-effect, and real examples.\n2. Self-Check Question: Can you explain the main takeaway in two sentences without looking at notes?\n\nTip: Configure your server-side AI proxy endpoint (VITE_AI_PROXY_URL) for live LLM tutoring.`,
      summary: `Document Summary (${subject}):\n• Main Theme: ${snippet}...\n• Key Action Items: Review core definitions and verify formulas.\n• Connect a backend AI proxy endpoint for full multi-page PDF summarization.`,
      notes: `# Study Notes — ${subject}\n\n## Key Points\n- Source excerpt: ${snippet}...\n- Important Terms: [Highlight key vocabulary]\n- Review Schedule: Day 1, Day 3, Day 7`,
      flashcards: `Flashcard 1:\nQ: What is the primary concept in "${subject}" from your text?\nA: ${snippet}...\n\nFlashcard 2:\nQ: How does this apply to exam problem-solving?\nA: Practice with past questions and active recall.`,
      quiz: `Practice Quiz (${subject}):\nQ1. Based on your notes ("${snippet.slice(0, 90)}..."), which principle is central?\nA) Core Definition\nB) Unrelated Factor\nC) None of the above\nAnswer: A`,
      plan: `7-Day Study Plan (${subject}):\n• Day 1–2: Read & annotate core material\n• Day 3–4: Active recall with flashcards\n• Day 5: Timed practice questions\n• Day 6–7: Mock review & weak-area revision`,
    };

    setOutput(modeTemplates[mode]);
    setLoading(false);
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
              Plan: <strong className="uppercase text-horizon-primary">{user?.plan || 'free'}</strong> • Secure backend proxy architecture (API keys never exposed in frontend).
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
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-horizon-subtext">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-horizon-subtext">
                  Backend AI Proxy URL (Optional)
                </label>
                <input
                  type="url"
                  value={apiEndpoint}
                  onChange={(e) => setApiEndpoint(e.target.value)}
                  placeholder="https://api.student.autojukti.com/ai"
                  className="mt-1 w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-horizon-subtext">
                Upload Study Document (.txt, .md, .pdf)
              </label>
              <input
                type="file"
                accept=".txt,.md,.pdf"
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
