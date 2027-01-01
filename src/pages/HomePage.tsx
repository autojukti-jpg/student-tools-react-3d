import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../data/i18n';
import { BOOK_RESOURCES } from '../data/platformData';
import { SEO } from '../components/SEO';
import {
  PageTransition,
  SkeletonCard,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';
import { Badge, Button, Card, PageContainer } from '../components/ui';
import { AboutContact } from '../components/AboutContact';

const HeroGlobe3D = lazy(() => import('../components/HeroGlobe3D'));

export const HomePage: React.FC = () => {
  const { language, scholarships, jobs, announcements, savedScholarshipIds } = useApp();
  const t = translations[language];

  const popularTools = [
    {
      title: 'Global GPA & CGPA Calculators',
      desc: 'US 4.0, UK Honours, ECTS, Canada & India GPA scales with a target CGPA planner.',
      to: '/calculators',
      icon: Calculator,
    },
    {
      title: 'AI Study Assistant',
      desc: 'Summarize PDFs, generate flashcards, quizzes, study plans & structured topic explanations.',
      to: '/ai-study',
      icon: Sparkles,
    },
    {
      title: 'Verified Scholarship Finder',
      desc: 'Filter by country, degree, funding type & GPA eligibility with official portals only.',
      to: '/scholarships',
      icon: GraduationCap,
    },
    {
      title: 'ATS CV & Resume Builder',
      desc: 'International resume formats (ATS, Europass, Modern), cover letter draft & print-to-PDF export.',
      to: '/cv-builder',
      icon: FileText,
    },
    {
      title: 'IELTS, TOEFL & Housing',
      desc: '6-area language exam practice, cost estimator & verified student accommodation portals.',
      to: '/study-abroad',
      icon: Globe,
    },
    {
      title: 'Career & Internships Worldwide',
      desc: 'Internships, remote jobs, graduate routes and application tracker on official portals worldwide.',
      to: '/career',
      icon: Briefcase,
    },
  ];

  return (
    <PageTransition>
      <SEO
        title="Home"
        description="Student Tools Global by AutoJukti — international student platform for AI study, GPA calculators, verified scholarships, IELTS prep, and career tools."
        path="/"
      />

      {/* 1. Cinematic Deep-Navy 3D Globe Hero */}
      <section className="relative overflow-hidden bg-[#0B1220] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,rgba(37,99,235,0.22),transparent_60%),radial-gradient(ellipse_at_20%_80%,rgba(16,185,129,0.12),transparent_55%)]"
        />

        <PageContainer className="relative z-10 py-10 sm:py-14 lg:py-16">
          {announcements[0] && (
            <div className="mb-8 inline-flex max-w-full flex-wrap items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-slate-200 backdrop-blur-sm">
              <span className="ai-pulse-dot h-2 w-2 rounded-full bg-emerald-400" />
              <span className="font-semibold text-white">{announcements[0].title}</span>
              <span className="hidden text-slate-300 sm:inline">— {announcements[0].message}</span>
            </div>
          )}

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
                {t.hero.badge}
              </p>
              <h1 className="ai-rise mt-3 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl sm:leading-[1.05]">
                Every student problem.{' '}
                <span className="ai-gradient-text">One beautiful workspace.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {t.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/dashboard">
                  <Button className="px-5 py-3 text-sm">
                    {t.hero.ctaPrimary}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link
                  to="/scholarships"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition-all hover:border-violet-300/60 hover:bg-white/10 hover:shadow-lg hover:shadow-violet-500/25"
                >
                  Explore Scholarships
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-5 border-t border-white/10 pt-6">
                <div>
                  <p className="font-mono text-2xl font-bold text-white">{scholarships.length}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Official Scholarship Portals</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-white">{jobs.length}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Verified Career Portals</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-emerald-400">
                    {savedScholarshipIds.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Saved in Your Workspace</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/10 bg-[#0F1B33]/60 p-2 shadow-hero">
                <Suspense fallback={<SkeletonCard className="h-[340px] border-white/10 bg-white/5" />}>
                  <HeroGlobe3D />
                </Suspense>
                <p className="pb-2 text-center text-[11px] text-slate-400">
                  Drag to explore • Live arcs connecting study hubs across UK, Germany, US, Canada, Japan & Australia
                </p>
              </div>
            </div>
          </div>
        </PageContainer>
      </section>

      <PageContainer>
        {/* 2. Dual Audience Entry Pathways */}
        <section className="grid gap-6 md:grid-cols-2">
          <Card hoverable className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="accent">Global Pathway</Badge>
                <BookOpen className="h-5 w-5 text-horizon-emerald" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-horizon-heading">
                {t.hero.bdPathTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-horizon-body">
                {t.hero.bdPathDesc}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/calculators" className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-heading hover:text-horizon-primary">
                GPA / CGPA Calculator
              </Link>
              <Link to="/career" className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-heading hover:text-horizon-primary">
                Global Job Portals
              </Link>
              <Link to="/books" className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-heading hover:text-horizon-primary">
                Textbooks & Prep
              </Link>
            </div>
          </Card>

          <Card hoverable className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="navy">International Pathway</Badge>
                <Globe className="h-5 w-5 text-horizon-navy-mid dark:text-blue-400" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-horizon-heading">
                {t.hero.globalPathTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-horizon-body">
                {t.hero.globalPathDesc}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/scholarships" className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-heading hover:text-horizon-primary">
                Global Scholarships
              </Link>
              <Link to="/study-abroad" className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-heading hover:text-horizon-primary">
                IELTS & Housing
              </Link>
              <Link to="/calculators" className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-heading hover:text-horizon-primary">
                US / UK / ECTS CGPA
              </Link>
            </div>
          </Card>
        </section>

        {/* 3. Core Student Tools */}
        <section className="mt-14">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-horizon-primary">
                Unified Platform
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-horizon-heading">
                Core Student Workspaces
              </h2>
            </div>
            <Link to="/dashboard" className="text-xs font-semibold text-horizon-primary hover:underline">
              Open My Dashboard →
            </Link>
          </div>

          <StaggerGrid className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <StaggerItem key={tool.title}>
                  <Card hoverable className="h-full">
                    <Link to={tool.to} className="flex h-full flex-col justify-between">
                      <div>
                        <div className="inline-flex rounded-xl bg-horizon-muted p-2.5 text-horizon-primary">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-4 font-display text-base font-bold text-horizon-heading">
                          {tool.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-horizon-body">
                          {tool.desc}
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-horizon-primary">
                        Open Workspace <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>

        {/* 4. Featured Scholarships Preview */}
        <section className="mt-14">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-horizon-emerald">
                Verified Official Links
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-horizon-heading">
                Featured Scholarships
              </h2>
            </div>
            <Link to="/scholarships" className="text-xs font-semibold text-horizon-primary hover:underline">
              View All ({scholarships.length}) →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {scholarships.slice(0, 3).map((s) => (
              <Card key={s.id} hoverable className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="navy">{s.country} • {s.degreeLevel}</Badge>
                    <Badge variant="accent">{s.fundingType}</Badge>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-horizon-heading">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-xs text-horizon-subtext">{s.provider}</p>
                </div>
                <a
                  href={s.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-horizon-primary hover:underline"
                >
                  Official Portal <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Card>
            ))}
          </div>
        </section>

        {/* 5. AI Study Workspace Preview */}
        <section className="mt-14 rounded-3xl border border-horizon-border bg-horizon-surface p-6 shadow-card sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Badge variant="primary">AI Study Assistant</Badge>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-horizon-heading sm:text-3xl">
                Turn Lecture Notes into Summaries, Flashcards & Study Plans
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-horizon-body">
                On a Premium account, use AI to understand lessons and make notes, flashcards and quizzes.
              </p>
              <ul className="mt-5 space-y-2 text-xs text-horizon-body">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-horizon-emerald" /> AI Study Tutor & Topic Explainer
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-horizon-emerald" /> Flashcards, Quizzes & 7-Day Plans
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-horizon-emerald" /> Log in with the same Student Tools account
                </li>
              </ul>
              <Link to="/ai-study" className="mt-6 inline-block">
                <Button variant="navy">
                  Launch AI Study Workspace <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="rounded-2xl border border-horizon-border bg-horizon-bg p-5 lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-horizon-subtext">
                Workspace Preview
              </p>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="rounded-xl border border-horizon-border bg-horizon-surface p-3.5">
                  <p className="font-semibold text-horizon-heading">1. Source Document</p>
                  <p className="mt-1 text-horizon-subtext">Upload `.txt`, `.md`, or `.pdf` lecture material.</p>
                </div>
                <div className="rounded-xl border border-horizon-border bg-horizon-surface p-3.5">
                  <p className="font-semibold text-horizon-heading">2. Structured Output</p>
                  <p className="mt-1 text-horizon-subtext">Generate active-recall flashcards, notes, and practice quizzes.</p>
                </div>
                <div className="rounded-xl border border-horizon-border bg-horizon-surface p-3.5">
                  <p className="font-semibold text-horizon-heading">3. Study Plan</p>
                  <p className="mt-1 text-horizon-subtext">Track deadlines directly in your Personalized Dashboard.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Career & Educational Resources Preview */}
        <section className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <div className="flex items-end justify-between">
              <h2 className="font-display text-xl font-bold text-horizon-heading">
                Career & Internship Portals
              </h2>
              <Link to="/career" className="text-xs font-semibold text-horizon-primary hover:underline">
                Explore All →
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {jobs.slice(0, 3).map((j) => (
                <Card key={j.id} hoverable className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <Badge variant={'primary'}>
                        {j.country} • {j.type}
                      </Badge>
                      <h3 className="mt-1.5 text-sm font-bold text-horizon-heading">{j.title}</h3>
                      <p className="text-xs text-horizon-subtext">{j.organization}</p>
                    </div>
                    <a
                      href={j.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${j.title}`}
                      className="rounded-lg border border-horizon-border p-2 text-horizon-primary hover:bg-horizon-muted"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between">
              <h2 className="font-display text-xl font-bold text-horizon-heading">
                Open Educational Resources
              </h2>
              <Link to="/books" className="text-xs font-semibold text-horizon-primary hover:underline">
                Browse Library →
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {BOOK_RESOURCES.slice(0, 3).map((b) => (
                <Card key={b.id} hoverable className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <Badge variant="navy">{b.category}</Badge>
                      <h3 className="mt-1.5 text-sm font-bold text-horizon-heading">{b.title}</h3>
                      <p className="text-xs text-horizon-subtext">{b.authorOrPublisher}</p>
                    </div>
                    <a
                      href={b.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${b.title}`}
                      className="rounded-lg border border-horizon-border p-2 text-horizon-emerald hover:bg-horizon-muted"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Trust & Verification Statement */}
        <section className="mt-14 rounded-2xl border border-horizon-border bg-horizon-muted/70 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="rounded-xl bg-horizon-surface p-2.5 text-horizon-emerald shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-horizon-heading">
                  Built on Verified Sources — Zero Fake Data
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-horizon-body">
                  Every scholarship, job portal and book links directly to its official source.
                  Deadline windows are labeled as the usual annual cycle — always confirm exact
                  dates on the official website.
                </p>
              </div>
            </div>
            <Link to="/auth" className="shrink-0">
              <Button variant="outline">View Free & Premium Plans</Button>
            </Link>
          </div>
        </section>

        {/* 8. About + Contact (bottom of homepage, not in top tabs) */}
        <AboutContact />
      </PageContainer>
    </PageTransition>
  );
};
