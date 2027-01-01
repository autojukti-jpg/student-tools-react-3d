import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Headphones,
  Home,
  Mic,
  PenTool,
  ShieldAlert,
} from 'lucide-react';
import { RENTAL_SAFETY_CHECKLIST, VERIFIED_HOUSING_DIRECTORIES } from '../data/platformData';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';
import {
  Badge,
  Button,
  Card,
  PageContainer,
  PageHeader,
  SectionTabs,
  inputBaseClass,
  useToast,
} from '../components/ui';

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
  const { showToast } = useToast();
  const [section, setSection] = useState<'ielts' | 'housing'>('ielts');
  const [moduleTab, setModuleTab] = useState<
    'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Vocabulary' | 'Grammar'
  >('Reading');
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [writingText, setWritingText] = useState('');
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [housingCountry, setHousingCountry] = useState('ALL');

  const markComplete = (mod: string) => {
    setCompletedModules((prev) => (prev.includes(mod) ? prev : [...prev, mod]));
    showToast(`${mod} practice progress saved.`);
  };

  const filteredHousing = VERIFIED_HOUSING_DIRECTORIES.filter(
    (h) => housingCountry === 'ALL' || h.country === housingCountry
  );

  const progressPct = Math.round((completedModules.length / 6) * 100);

  return (
    <PageTransition>
      <SEO
        title="Study Abroad, IELTS/TOEFL & Housing"
        description="IELTS & TOEFL 6-area practice with progress tracking, and verified international student housing directories with a rental safety checklist."
        path="/study-abroad"
      />

      <PageContainer>
        <PageHeader
          badge="International Preparation"
          title="Study Abroad: IELTS/TOEFL & Verified Housing"
          description="Practice core language exam skills and discover official university housing portals safely before relocating."
        />

        <SectionTabs
          layoutId="study-abroad-tabs"
          active={section}
          onChange={setSection}
          tabs={[
            { id: 'ielts', label: 'IELTS & TOEFL Practice', icon: BookOpen },
            { id: 'housing', label: 'Verified Accommodation', icon: Home },
          ]}
        />

        {section === 'ielts' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="flex flex-wrap gap-2 border-b border-horizon-border pb-4">
                {(['Reading', 'Listening', 'Writing', 'Speaking', 'Vocabulary', 'Grammar'] as const).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setModuleTab(m);
                        setSelectedOpt(null);
                      }}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        moduleTab === m
                          ? 'bg-[#173B70] text-white'
                          : 'bg-horizon-muted text-horizon-subtext hover:text-horizon-heading'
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
                    {moduleTab === 'Listening' ? (
                      <Headphones className="h-4 w-4" />
                    ) : (
                      <BookOpen className="h-4 w-4" />
                    )}
                    {moduleTab} Drill
                  </div>
                  <p className="mt-3 rounded-xl border border-horizon-border bg-horizon-bg p-4 text-sm leading-relaxed text-horizon-heading">
                    {IELTS_MODULES[moduleTab].prompt}
                  </p>
                  <div className="mt-4 space-y-2.5">
                    {IELTS_MODULES[moduleTab].options.map((opt, idx) => {
                      const isPicked = selectedOpt === idx;
                      const isRight = idx === IELTS_MODULES[moduleTab].answerIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setSelectedOpt(idx);
                            if (isRight) markComplete(moduleTab);
                          }}
                          className={`block w-full rounded-xl border px-4 py-3 text-left text-xs font-medium transition-colors ${
                            isPicked
                              ? isRight
                                ? 'border-horizon-emerald bg-horizon-emerald/10 text-emerald-700 dark:text-emerald-400'
                                : 'border-red-500 bg-red-500/10 text-red-600'
                              : 'border-horizon-border bg-horizon-surface text-horizon-heading hover:border-horizon-primary'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {moduleTab === 'Writing' && (
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-horizon-primary">
                    <PenTool className="h-4 w-4" /> IELTS Writing Task 2 / TOEFL Independent Essay
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-horizon-body">
                    Topic: Some universities require students to study abroad for one semester.
                    Discuss the advantages and disadvantages. (Target: 250+ words)
                  </p>
                  <textarea
                    rows={8}
                    value={writingText}
                    onChange={(e) => setWritingText(e.target.value)}
                    placeholder="Write your academic essay here..."
                    className={`${inputBaseClass} mt-3 text-sm leading-relaxed`}
                  />
                  <div className="mt-3 flex items-center justify-between text-xs text-horizon-subtext">
                    <span>
                      Word count:{' '}
                      <strong className="font-mono text-horizon-heading">
                        {writingText.trim() ? writingText.trim().split(/\s+/).length : 0}
                      </strong>
                    </span>
                    <Button variant="secondary" onClick={() => markComplete('Writing')}>
                      Save Progress
                    </Button>
                  </div>
                </div>
              )}

              {moduleTab === 'Speaking' && (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-horizon-primary">
                    <Mic className="h-4 w-4" /> Speaking Part 2 Cue Card
                  </div>
                  <div className="rounded-xl border border-horizon-border bg-horizon-bg p-5 text-sm text-horizon-heading">
                    <p className="font-semibold">
                      Describe an academic subject you find fascinating.
                    </p>
                    <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs text-horizon-body">
                      <li>What the subject is and when you first studied it</li>
                      <li>Why it interests you</li>
                      <li>How it connects to your future career goals</li>
                    </ul>
                  </div>
                  <Button variant="secondary" onClick={() => markComplete('Speaking')}>
                    Mark Speaking Practice Complete
                  </Button>
                </div>
              )}
            </Card>

            <Card className="h-fit">
              <h2 className="font-display text-base font-bold text-horizon-heading">
                Session Progress
              </h2>
              <p className="mt-1 text-xs text-horizon-subtext">
                {completedModules.length} of 6 modules completed ({progressPct}%)
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-horizon-muted">
                <div
                  className="h-full rounded-full bg-horizon-emerald transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="mt-4 space-y-2">
                {['Reading', 'Listening', 'Writing', 'Speaking', 'Vocabulary', 'Grammar'].map((m) => (
                  <div
                    key={m}
                    className="flex items-center justify-between rounded-xl bg-horizon-muted px-3.5 py-2 text-xs"
                  >
                    <span className="font-medium text-horizon-heading">{m}</span>
                    {completedModules.includes(m) ? (
                      <CheckCircle2 className="h-4 w-4 text-horizon-emerald" />
                    ) : (
                      <span className="text-[11px] text-horizon-subtext">Pending</span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {section === 'housing' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-horizon-heading">
                  Verified Student Housing Directories
                </h2>
                <select
                  aria-label="Filter Housing by Country"
                  value={housingCountry}
                  onChange={(e) => setHousingCountry(e.target.value)}
                  className="rounded-xl border border-horizon-border bg-horizon-surface px-3.5 py-2 text-xs font-medium text-horizon-heading"
                >
                  <option value="ALL">All Countries</option>
                  <option value="DE">Germany</option>
                  <option value="UK">United Kingdom</option>
                  <option value="CA">Canada</option>
                  <option value="BD">Bangladesh</option>
                </select>
              </div>
              {filteredHousing.map((h) => (
                <Card key={h.id} hoverable>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="navy">
                      {h.country} • {h.type}
                    </Badge>
                    <span className="font-mono text-xs font-semibold text-horizon-emerald">
                      {h.estimatedMonthlyRange}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-horizon-heading">
                    {h.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-horizon-subtext">Cities: {h.city}</p>
                  <p className="mt-2 text-xs leading-relaxed text-horizon-body">{h.notes}</p>
                  <a
                    href={h.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-horizon-primary hover:underline"
                  >
                    Visit Official Housing Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Card>
              ))}
            </div>

            <Card className="h-fit">
              <div className="flex items-center gap-2 text-amber-600">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="font-display text-base font-bold text-horizon-heading">
                  Rental Safety Checklist
                </h3>
              </div>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-horizon-body">
                {RENTAL_SAFETY_CHECKLIST.map((tip, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono font-bold text-horizon-primary">{i + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </PageContainer>
    </PageTransition>
  );
};
