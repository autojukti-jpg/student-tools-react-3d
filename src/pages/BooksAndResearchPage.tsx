import React, { useState } from 'react';
import { BookOpen, Copy, ExternalLink, Quote } from 'lucide-react';
import { BOOK_RESOURCES } from '../data/platformData';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const BooksAndResearchPage: React.FC = () => {
  const [style, setStyle] = useState<'APA' | 'MLA' | 'Harvard'>('APA');
  const [author, setAuthor] = useState('Rahman, A.');
  const [year, setYear] = useState('2025');
  const [title, setTitle] = useState('Machine Learning in Higher Education');
  const [source, setSource] = useState('Journal of Educational Technology');
  const [references, setReferences] = useState<string[]>([]);
  const [topicField, setTopicField] = useState('Computer Science');

  const formattedCitation =
    style === 'APA'
      ? `${author} (${year}). ${title}. ${source}.`
      : style === 'MLA'
      ? `${author} "${title}." ${source}, ${year}.`
      : `${author} (${year}) '${title}', ${source}.`;

  const topicIdeas: Record<string, string[]> = {
    'Computer Science': [
      'Evaluating AI-assisted study tools on undergraduate retention',
      'Low-bandwidth EdTech optimization for developing regions',
    ],
    Economics: [
      'Impact of merit-based scholarships on tertiary graduation rates',
      'Remittance flows and higher education investment in South Asia',
    ],
    'Public Health': [
      'University student mental health support systems post-2025',
      'Urban air quality awareness among campus communities',
    ],
  };

  return (
    <PageTransition>
      <SEO
        title="Books, Admission Prep & Research Citations"
        description="Access official NCTB Bangladesh books, OpenStax & MIT textbooks, Admission Test resources, and APA/MLA/Harvard Citation Assistant."
        path="/books"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-horizon-text">
          Books, Admission Prep & Research Assistant
        </h1>
        <p className="mt-1 text-sm text-horizon-subtext">
          Official textbooks (NCTB, OpenStax, MIT OCW), Bangladesh admission resources, and academic citation tools.
        </p>

        {/* Books & Courses Directory */}
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {BOOK_RESOURCES.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card"
            >
              <div>
                <span className="rounded-md bg-horizon-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-horizon-primary">
                  {b.category} • {b.level}
                </span>
                <h2 className="mt-3 font-display text-base font-bold text-horizon-text">
                  {b.title}
                </h2>
                <p className="text-xs text-horizon-subtext">{b.authorOrPublisher}</p>
                <p className="mt-2 text-xs leading-relaxed text-horizon-subtext">{b.description}</p>
              </div>
              <a
                href={b.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-horizon-emerald hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" /> Open Official Resource{' '}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>

        {/* Research & Citation Assistant */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-horizon-text">
                APA / MLA / Harvard Citation Generator
              </h2>
              <div className="flex gap-1.5">
                {(['APA', 'MLA', 'Harvard'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      style === s
                        ? 'bg-horizon-primary text-white'
                        : 'bg-horizon-muted text-horizon-text'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author(s)"
                className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year"
                className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Paper / Book Title"
                className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text sm:col-span-2"
              />
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Journal / Publisher"
                className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text sm:col-span-2"
              />
            </div>

            <div className="mt-4 rounded-xl bg-horizon-muted p-4 text-xs text-horizon-text">
              <Quote className="mb-1 h-4 w-4 text-horizon-primary" />
              <p className="font-medium">{formattedCitation}</p>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(formattedCitation)}
                className="inline-flex items-center gap-1 rounded-lg border border-horizon-border px-3 py-1.5 text-xs font-semibold text-horizon-text"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
              <button
                type="button"
                onClick={() => setReferences((p) => [formattedCitation, ...p])}
                className="rounded-lg bg-horizon-primary px-3 py-1.5 text-xs font-semibold text-white"
              >
                Save to Reference Manager
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-bold text-horizon-text">
                Reference Manager ({references.length})
              </h2>
              {references.length === 0 ? (
                <p className="mt-3 text-xs text-horizon-subtext">
                  No saved citations yet. Generate a citation and click "Save to Reference Manager".
                </p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs text-horizon-text">
                  {references.map((r, i) => (
                    <li key={i} className="rounded-lg bg-horizon-muted p-2.5">
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-horizon-text">
                  Research Topic Suggestions
                </h2>
                <select
                  value={topicField}
                  onChange={(e) => setTopicField(e.target.value)}
                  className="rounded-lg border border-horizon-border bg-horizon-bg px-2.5 py-1 text-xs text-horizon-text"
                >
                  {Object.keys(topicIdeas).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-horizon-subtext">
                {topicIdeas[topicField].map((idea) => (
                  <li key={idea}>{idea}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
