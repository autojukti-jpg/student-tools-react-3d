import React, { useState } from 'react';
import { BookOpen, Copy, ExternalLink, Quote } from 'lucide-react';
import { BOOK_RESOURCES } from '../data/platformData';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';
import {
  Badge,
  Button,
  Card,
  PageContainer,
  PageHeader,
  inputBaseClass,
  useToast,
} from '../components/ui';

export const BooksAndResearchPage: React.FC = () => {
  const { showToast } = useToast();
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

      <PageContainer>
        <PageHeader
          badge="Open Academic Library"
          title="Books, Admission Prep & Research Assistant"
          description="Official textbooks (NCTB, OpenStax, MIT OCW), Bangladesh admission resources, and academic citation tools."
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BOOK_RESOURCES.map((b) => (
            <Card key={b.id} hoverable className="flex flex-col justify-between">
              <div>
                <Badge variant="navy">
                  {b.category} • {b.level}
                </Badge>
                <h2 className="mt-3 font-display text-base font-bold text-horizon-heading">
                  {b.title}
                </h2>
                <p className="mt-0.5 text-xs text-horizon-subtext">{b.authorOrPublisher}</p>
                <p className="mt-2 text-xs leading-relaxed text-horizon-body">{b.description}</p>
              </div>
              <a
                href={b.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-horizon-emerald hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" /> Open Official Resource{' '}
                <ExternalLink className="h-3 w-3" />
              </a>
            </Card>
          ))}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-horizon-heading">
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
                        : 'bg-horizon-muted text-horizon-subtext hover:text-horizon-heading'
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
                className={inputBaseClass}
              />
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year"
                className={inputBaseClass}
              />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Paper / Book Title"
                className={`${inputBaseClass} sm:col-span-2`}
              />
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Journal / Publisher"
                className={`${inputBaseClass} sm:col-span-2`}
              />
            </div>

            <div className="mt-4 rounded-xl border border-horizon-border bg-horizon-bg p-4 text-xs text-horizon-heading">
              <Quote className="mb-1 h-4 w-4 text-horizon-primary" />
              <p className="font-medium">{formattedCitation}</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard?.writeText(formattedCitation);
                  showToast('Citation copied to clipboard.');
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy Citation
              </Button>
              <Button
                onClick={() => {
                  setReferences((p) => [formattedCitation, ...p]);
                  showToast('Saved to Reference Manager.');
                }}
              >
                Save to Reference Manager
              </Button>
            </div>
          </Card>

          <div className="space-y-6">
            <Card>
              <h2 className="font-display text-lg font-bold text-horizon-heading">
                Reference Manager ({references.length})
              </h2>
              {references.length === 0 ? (
                <p className="mt-3 text-xs text-horizon-subtext">
                  No saved citations yet. Generate a citation and click "Save to Reference Manager".
                </p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs text-horizon-heading">
                  {references.map((r, i) => (
                    <li key={i} className="rounded-xl bg-horizon-muted p-3">
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-horizon-heading">
                  Research Topic Suggestions
                </h2>
                <select
                  value={topicField}
                  onChange={(e) => setTopicField(e.target.value)}
                  className="rounded-lg border border-horizon-border bg-horizon-bg px-2.5 py-1.5 text-xs text-horizon-heading"
                >
                  {Object.keys(topicIdeas).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-horizon-body">
                {topicIdeas[topicField].map((idea) => (
                  <li key={idea}>{idea}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </PageContainer>
    </PageTransition>
  );
};
