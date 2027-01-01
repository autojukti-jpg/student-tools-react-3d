import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calculator,
  FileText,
  Globe,
  GraduationCap,
  Sparkles,
  Users,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { translations } from '../data/i18n';
import { SEO } from '../components/SEO';
import {
  PageTransition,
  SkeletonCard,
  StaggerGrid,
  StaggerItem,
  TiltCard3D,
} from '../components/MotionPrimitives';

const HeroGlobe3D = lazy(() => import('../components/HeroGlobe3D'));

export const HomePage: React.FC = () => {
  const { theme, language, scholarships, announcements, savedScholarshipIds } = useApp();
  const t = translations[language];

  const popularTools = [
    {
      title: 'Global & BD GPA Calculator',
      desc: 'US 4.0, UK Honours, ECTS, SSC, HSC, Diploma & BSc CGPA with configurable scales.',
      to: '/calculators',
      icon: Calculator,
      accent: 'text-horizon-primary bg-horizon-primary/10',
    },
    {
      title: 'AI Study Assistant',
      desc: 'Summarize PDFs, generate flashcards, quizzes, study plans & topic explanations.',
      to: '/ai-study',
      icon: Sparkles,
      accent: 'text-horizon-indigo bg-horizon-indigo/10',
    },
    {
      title: 'Verified Scholarship Finder',
      desc: 'Filter by country, degree, funding type & eligibility with official links only.',
      to: '/scholarships',
      icon: GraduationCap,
      accent: 'text-horizon-emerald bg-horizon-emerald/10',
    },
    {
      title: 'ATS CV & Resume Builder',
      desc: 'International & Bangladesh resume formats, cover letter helper & PDF export.',
      to: '/cv-builder',
      icon: FileText,
      accent: 'text-amber-600 bg-amber-500/10',
    },
    {
      title: 'IELTS, TOEFL & Study Abroad',
      desc: '4-module exam practice, living cost estimator & verified housing directories.',
      to: '/study-abroad',
      icon: Globe,
      accent: 'text-horizon-primary bg-horizon-primary/10',
    },
    {
      title: 'Career, Jobs & BD Govt Circulars',
      desc: 'Internships, remote jobs, graduate roles, tracker & BPSC/Teletalk circulars.',
      to: '/career',
      icon: Briefcase,
      accent: 'text-horizon-emerald bg-horizon-emerald/10',
    },
  ];

  return (
    <PageTransition>
      <SEO
        title="Home"
        description="Student Tools (student.autojukti.com) — Global and Bangladesh student platform for AI study, GPA calculators, verified scholarships, IELTS prep, and career tools."
        path="/"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Announcement Banner */}
        {announcements[0] && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2.5 text-xs shadow-sm">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-horizon-emerald/15 px-2 py-0.5 font-semibold text-horizon-emerald">
                Update
              </span>
              <span className="font-medium text-horizon-text">{announcements[0].title}:</span>
              <span className="text-horizon-subtext">{announcements[0].message}</span>
            </div>
            <Link to="/scholarships" className="font-semibold text-horizon-primary hover:underline">
              Explore Scholarships →
            </Link>
          </div>
        )}

        {/* Interactive 3D Hero Section */}
        <section className="grid items-center gap-8 rounded-3xl border border-horizon-border bg-horizon-surface p-6 shadow-card sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-horizon-border bg-horizon-muted px-3 py-1 text-xs font-semibold text-horizon-primary">
              <Award className="h-3.5 w-3.5" />
              {t.hero.badge}
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-horizon-text sm:text-5xl sm:leading-[1.12]">
              {t.hero.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-horizon-subtext">
              {t.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-horizon-primary px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  {t.hero.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/calculators"
                  className="inline-flex items-center gap-2 rounded-xl border border-horizon-border bg-horizon-muted px-5 py-3 text-sm font-semibold text-horizon-text hover:border-horizon-primary"
                >
                  {t.hero.ctaSecondary}
                </Link>
              </motion.div>
            </div>

            {/* Real Platform State Summary (No fake stats) */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-horizon-border pt-6">
              <div>
                <p className="font-mono text-xl font-bold text-horizon-text">
                  {scholarships.length}
                </p>
                <p className="text-xs text-horizon-subtext">Verified Scholarship Portals</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-horizon-text">10+</p>
                <p className="text-xs text-horizon-subtext">Integrated Student Workspaces</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-horizon-emerald">
                  {savedScholarshipIds.length}
                </p>
                <p className="text-xs text-horizon-subtext">Saved in Your Workspace</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-horizon-border bg-horizon-bg/60 p-2">
              <Suspense fallback={<SkeletonCard className="h-[340px]" />}>
                <HeroGlobe3D isDark={theme === 'dark'} />
              </Suspense>
              <p className="pb-2 text-center text-[11px] text-horizon-subtext">
                Drag to rotate • Academic links from Dhaka to global study hubs
              </p>
            </div>
          </div>
        </section>

        {/* Dual Audience Entry Points: Bangladesh & International */}
        <section className="mt-10 grid gap-6 md:grid-cols-2">
          <TiltCard3D className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-horizon-emerald/15 px-3 py-1 text-xs font-semibold text-horizon-emerald">
                Bangladesh Students
              </span>
              <BookOpen className="h-5 w-5 text-horizon-emerald" />
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-horizon-text">
              {t.hero.bdPathTitle}
            </h2>
            <p className="mt-2 text-sm text-horizon-subtext">{t.hero.bdPathDesc}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/calculators"
                className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-text hover:bg-horizon-emerald/15 hover:text-horizon-emerald"
              >
                SSC / HSC / Diploma GPA
              </Link>
              <Link
                to="/career"
                className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-text hover:bg-horizon-emerald/15 hover:text-horizon-emerald"
              >
                BD Govt Jobs
              </Link>
              <Link
                to="/books"
                className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-text hover:bg-horizon-emerald/15 hover:text-horizon-emerald"
              >
                NCTB & Admission Prep
              </Link>
            </div>
          </TiltCard3D>

          <TiltCard3D className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-horizon-primary/15 px-3 py-1 text-xs font-semibold text-horizon-primary">
                International Students
              </span>
              <Globe className="h-5 w-5 text-horizon-primary" />
            </div>
            <h2 className="mt-3 font-display text-xl font-bold text-horizon-text">
              {t.hero.globalPathTitle}
            </h2>
            <p className="mt-2 text-sm text-horizon-subtext">{t.hero.globalPathDesc}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/scholarships"
                className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-text hover:bg-horizon-primary/15 hover:text-horizon-primary"
              >
                Global Scholarships
              </Link>
              <Link
                to="/study-abroad"
                className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-text hover:bg-horizon-primary/15 hover:text-horizon-primary"
              >
                IELTS & TOEFL + Housing
              </Link>
              <Link
                to="/calculators"
                className="rounded-lg bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-text hover:bg-horizon-primary/15 hover:text-horizon-primary"
              >
                US / UK / ECTS CGPA
              </Link>
            </div>
          </TiltCard3D>
        </section>

        {/* Popular Tools Grid with Staggered Animations & 3D Tilt */}
        <section className="mt-12">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-horizon-text">
                Core Student Workspaces
              </h2>
              <p className="mt-1 text-sm text-horizon-subtext">
                Built for speed, accuracy, and everyday university life.
              </p>
            </div>
            <Link to="/community" className="hidden items-center gap-1 text-xs font-semibold text-horizon-primary sm:inline-flex">
              <Users className="h-4 w-4" /> Join Community
            </Link>
          </div>

          <StaggerGrid className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <StaggerItem key={tool.title}>
                  <TiltCard3D className="h-full rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card transition-shadow hover:shadow-card-hover">
                    <Link to={tool.to} className="flex h-full flex-col justify-between">
                      <div>
                        <div className={`inline-flex rounded-xl p-2.5 ${tool.accent}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-4 font-display text-lg font-bold text-horizon-text">
                          {tool.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-horizon-subtext">
                          {tool.desc}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-horizon-primary">
                        Open Tool <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </TiltCard3D>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>
      </div>
    </PageTransition>
  );
};
