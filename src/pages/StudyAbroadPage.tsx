import React, { useState } from 'react';
import { BookOpen, CheckCircle, ExternalLink, Headphones, Home, Mic, PenTool, ShieldAlert } from 'lucide-react';
import { RENTAL_SAFETY_CHECKLIST, VERIFIED_HOUSING_DIRECTORIES } from '../data/platformData';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

const IELTS_MODULES = {
  Reading: {
    prompt:
      'Passage Excerpt: "Urban vertical farming reduces transport emissions by locating food production near city centers, though energy costs for LED lighting remain a key challenge." Question: What is identified as a primary operational challenge?',
    options: [
      'Lack of urban consumers',
      'Energy costs for LED lighting',
      'Excessive rainfall in cities',
    ],
    answerIndex: 1,
  },
  Listening: {
    prompt:
      'Audio Transcript Drill: "Library orientation begins at 10:15 AM in Hall B. Bring your student ID card to activate printing credits." Question: Where does orientation take place?',
    options: ['Hall A at 10:00 AM', 'Hall B at 10:15 AM', 'Main Desk at 11:00 AM'],
    answerIndex: 1,
  },
  Grammar: {
    prompt:
      'Choose the correct academic sentence: "Hardly ____ the lecture begun when the projector failed."',
    options: ['had', 'has', 'did'],
    answerIndex: 0,
  },
  Vocabulary: {
    prompt: 'Select the closest academic synonym for "mitigate":',
    options: ['Worsen', 'Alleviate', 'Ignore'],
    answerIndex: 1,
  },
};

export const StudyAbroadPage: React.FC = () => {
  const [section, setSection] = useState<'ielts' | 'housing'>('ielts');
  const [moduleTab, setModuleTab] = useState<'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Vocabulary' | 'Grammar'>('Reading');
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [writingText, setWritingText] = useState('');
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [housingCountry, setHousingCountry] = useState('ALL');

  const markComplete = (mod: string) => {
    setCompletedModules((prev) => (prev.includes(mod) ? prev : [...prev, mod]));
  };

  const filteredHousing = VERIFIED_HOUSING_DIRECTORIES.filter(
    (h) => housingCountry === 'ALL' || h.country === housingCountry
  );

  return (
    <PageTransition>
      <SEO
        title="Study Abroad, IELTS/TOEFL & Housing"
        description="IELTS & TOEFL 4-module practice, vocabulary & grammar drills, and verified international student housing directories with rental safety checklist."
        path="/study-abroad"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-horizon-text">
          Study Abroad Hub: IELTS/TOEFL & Verified Housing
        </h1>
        <p className="mt-1 text-sm text-horizon-subtext">
          Prepare for language exams and explore official student accommodation portals safely.
        </p>

        <div className="mt-6 flex gap-2 border-b border-horizon-border pb-3">
          <button
            type="button"
            onClick={() => setSection('ielts')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${
              section === 'ielts'
                ? 'bg-horizon-primary text-white'
                : 'bg-horizon-surface text-horizon-subtext'
            }`}
          >
            <BookOpen className="h-4 w-4" /> IELTS & TOEFL Practice
          </button>
          <button
            type="button"
            onClick={() => setSection('housing')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${
              section === 'housing'
                ? 'bg-horizon-primary text-white'
                : 'bg-horizon-surface text-horizon-subtext'
            }`}
          >
            <Home className="h-4 w-4" /> Accommodation Finder
          </button>
        </div>

        {section === 'ielts' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card lg:col-span-2">
              <div className="flex flex-wrap gap-2">
                {(['Reading', 'Listening', 'Writing', 'Speaking', 'Vocabulary', 'Grammar'] as const).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setModuleTab(m);
                        setSelectedOpt(null);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        moduleTab === m
                          ? 'bg-horizon-indigo text-white'
                          : 'bg-horizon-muted text-horizon-text'
                      }`}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>

              {(moduleTab === 'Reading' ||
                moduleTab === 'Listening' ||
                moduleTab === 'Vocabulary' ||
                moduleTab === 'Grammar') && (
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-horizon-primary">
                    {moduleTab === 'Listening' ? <Headphones className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                    {moduleTab} Drill
                  </div>
                  <p className="mt-3 rounded-xl bg-horizon-muted p-4 text-sm leading-relaxed text-horizon-text">
                    {IELTS_MODULES[moduleTab].prompt}
                  </p>
                  <div className="mt-4 space-y-2">
                    {IELTS_MODULES[moduleTab].options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedOpt(idx);
                          if (idx === IELTS_MODULES[moduleTab].answerIndex) {
                            markComplete(moduleTab);
                          }
                        }}
                        className={`block w-full rounded-xl border px-4 py-2.5 text-left text-xs font-medium ${
                          selectedOpt === idx
                            ? idx === IELTS_MODULES[moduleTab].answerIndex
                              ? 'border-horizon-emerald bg-horizon-emerald/10 text-horizon-emerald'
                              : 'border-red-500 bg-red-500/10 text-red-500'
                            : 'border-horizon-border bg-horizon-bg text-horizon-text hover:border-horizon-primary'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {moduleTab === 'Writing' && (
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-horizon-primary">
                    <PenTool className="h-4 w-4" /> IELTS Writing Task 2 / TOEFL Independent Essay
                  </div>
                  <p className="mt-2 text-xs text-horizon-subtext">
                    Topic: Some universities require students to study abroad for one semester. Discuss the advantages and disadvantages. (Aim for 250+ words)
                  </p>
                  <textarea
                    rows={7}
                    value={writingText}
                    onChange={(e) => setWritingText(e.target.value)}
                    placeholder="Write your academic essay here..."
                    className="mt-3 w-full rounded-xl border border-horizon-border bg-horizon-bg p-3 text-sm text-horizon-text"
                  />
                  <div className="mt-2 flex items-center justify-between text-xs text-horizon-subtext">
                    <span>
                      Word count:{' '}
                      <strong className="font-mono text-horizon-text">
                        {writingText.trim() ? writingText.trim().split(/\s+/).length : 0}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => markComplete('Writing')}
                      className="rounded-lg bg-horizon-emerald px-3 py-1.5 font-semibold text-white"
                    >
                      Save Progress
                    </button>
                  </div>
                </div>
              )}

              {moduleTab === 'Speaking' && (
                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-horizon-primary">
                    <Mic className="h-4 w-4" /> Speaking Part 2 Cue Card
                  </div>
                  <div className="rounded-xl bg-horizon-muted p-4 text-sm text-horizon-text">
                    <p className="font-semibold">Describe an academic subject you find fascinating.</p>
                    <ul className="mt-2 list-disc pl-5 text-xs text-horizon-subtext">
                      <li>What the subject is and when you first studied it</li>
                      <li>Why it interests you</li>
                      <li>How it connects to your future career goals</li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => markComplete('Speaking')}
                    className="rounded-lg bg-horizon-emerald px-4 py-2 text-xs font-semibold text-white"
                  >
                    Mark Speaking Practice Done
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <h2 className="font-display text-base font-bold text-horizon-text">
                Practice Progress
              </h2>
              <p className="mt-1 text-xs text-horizon-subtext">
                Completed modules in this session: {completedModules.length} / 6
              </p>
              <div className="mt-4 space-y-2">
                {['Reading', 'Listening', 'Writing', 'Speaking', 'Vocabulary', 'Grammar'].map((m) => (
                  <div
                    key={m}
                    className="flex items-center justify-between rounded-lg bg-horizon-muted px-3 py-2 text-xs"
                  >
                    <span className="text-horizon-text">{m}</span>
                    {completedModules.includes(m) ? (
                      <CheckCircle className="h-4 w-4 text-horizon-emerald" />
                    ) : (
                      <span className="text-horizon-subtext">Pending</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'housing' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-horizon-text">
                  Verified Student Housing Directories
                </h2>
                <select
                  value={housingCountry}
                  onChange={(e) => setHousingCountry(e.target.value)}
                  className="rounded-lg border border-horizon-border bg-horizon-surface px-3 py-1.5 text-xs text-horizon-text"
                >
                  <option value="ALL">All Countries</option>
                  <option value="DE">Germany</option>
                  <option value="UK">United Kingdom</option>
                  <option value="CA">Canada</option>
                  <option value="BD">Bangladesh</option>
                </select>
              </div>
              {filteredHousing.map((h) => (
                <div
                  key={h.id}
                  className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-horizon-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-horizon-primary">
                      {h.country} • {h.type}
                    </span>
                    <span className="font-mono text-xs font-semibold text-horizon-emerald">
                      {h.estimatedMonthlyRange}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-horizon-text">
                    {h.name}
                  </h3>
                  <p className="text-xs text-horizon-subtext">Cities: {h.city}</p>
                  <p className="mt-2 text-xs text-horizon-subtext">{h.notes}</p>
                  <a
                    href={h.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-horizon-primary hover:underline"
                  >
                    Visit Official Housing Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <div className="flex items-center gap-2 text-amber-600">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="font-display text-base font-bold text-horizon-text">
                  Rental Safety Checklist
                </h3>
              </div>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-horizon-subtext">
                {RENTAL_SAFETY_CHECKLIST.map((tip, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono font-bold text-horizon-primary">{i + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};
