import React, { useMemo, useState } from 'react';
import { Calculator, Clock, DollarSign, ExternalLink, GraduationCap, Plus, Scale, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUNTRIES, STUDENT_DISCOUNTS, STUDY_ABROAD_ESTIMATES } from '../data/platformData';
import { CountryCode } from '../types';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

type CalcTab = 'global-gpa' | 'bd-gpa' | 'abroad-cost' | 'daily-life';

interface CourseRow {
  id: string;
  name: string;
  credits: number;
  gradePoint: number;
}

const DEFAULT_SCALES: Record<string, { label: string; max: number; grades: { label: string; point: number }[] }> = {
  US_4: {
    label: 'US 4.0 Scale',
    max: 4.0,
    grades: [
      { label: 'A (93-100%)', point: 4.0 },
      { label: 'A- (90-92%)', point: 3.7 },
      { label: 'B+ (87-89%)', point: 3.3 },
      { label: 'B (83-86%)', point: 3.0 },
      { label: 'B- (80-82%)', point: 2.7 },
      { label: 'C+ (77-79%)', point: 2.3 },
      { label: 'C (73-76%)', point: 2.0 },
      { label: 'D (60-69%)', point: 1.0 },
      { label: 'F (<60%)', point: 0.0 },
    ],
  },
  BD_UNI_4: {
    label: 'Bangladesh University / UGC 4.0 Scale',
    max: 4.0,
    grades: [
      { label: 'A+ (80%+)', point: 4.0 },
      { label: 'A (75-79%)', point: 3.75 },
      { label: 'A- (70-74%)', point: 3.5 },
      { label: 'B+ (65-69%)', point: 3.25 },
      { label: 'B (60-64%)', point: 3.0 },
      { label: 'B- (55-59%)', point: 2.75 },
      { label: 'C+ (50-54%)', point: 2.5 },
      { label: 'C (45-49%)', point: 2.25 },
      { label: 'D (40-44%)', point: 2.0 },
      { label: 'F (<40%)', point: 0.0 },
    ],
  },
  ECTS: {
    label: 'European ECTS Credit Scale (4.0 Equivalent)',
    max: 4.0,
    grades: [
      { label: 'A (Excellent)', point: 4.0 },
      { label: 'B (Very Good)', point: 3.5 },
      { label: 'C (Good)', point: 3.0 },
      { label: 'D (Satisfactory)', point: 2.5 },
      { label: 'E (Sufficient)', point: 2.0 },
      { label: 'F (Fail)', point: 0.0 },
    ],
  },
};

export const CalculatorsPage: React.FC = () => {
  const { addGpaRecord, trackToolUsage } = useApp();
  const [tab, setTab] = useState<CalcTab>('global-gpa');

  // Global GPA State
  const [scaleKey, setScaleKey] = useState<string>('US_4');
  const [customMaxScale, setCustomMaxScale] = useState<number>(4.0);
  const [prevCgpa, setPrevCgpa] = useState<number>(3.5);
  const [prevCredits, setPrevCredits] = useState<number>(30);
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: '1', name: 'Algorithms', credits: 3, gradePoint: 4.0 },
    { id: '2', name: 'Linear Algebra', credits: 3, gradePoint: 3.7 },
    { id: '3', name: 'Academic Writing', credits: 3, gradePoint: 3.3 },
  ]);

  const semesterStats = useMemo(() => {
    const totalCredits = courses.reduce((sum, c) => sum + Number(c.credits || 0), 0);
    const weighted = courses.reduce(
      (sum, c) => sum + Number(c.credits || 0) * Number(c.gradePoint || 0),
      0
    );
    const semesterGpa = totalCredits > 0 ? weighted / totalCredits : 0;
    const cumulativeCredits = totalCredits + Number(prevCredits || 0);
    const cumulativeGpa =
      cumulativeCredits > 0
        ? (weighted + Number(prevCgpa || 0) * Number(prevCredits || 0)) / cumulativeCredits
        : 0;
    return { semesterGpa, totalCredits, cumulativeGpa, cumulativeCredits };
  }, [courses, prevCgpa, prevCredits]);

  // Bangladesh SSC/HSC/Diploma/BSc State
  const [bdLevel, setBdLevel] = useState<'SSC' | 'HSC' | 'Diploma' | 'BSc'>('HSC');
  const [bdGrades, setBdGrades] = useState<number[]>([5.0, 5.0, 4.0, 5.0, 4.0, 5.0]);
  const [bdFourthSubject, setBdFourthSubject] = useState<number>(5.0);

  const bdGpa = useMemo(() => {
    if (bdLevel === 'SSC' || bdLevel === 'HSC') {
      const hasFail = bdGrades.some((g) => g === 0);
      if (hasFail) return 0;
      const baseSum = bdGrades.reduce((a, b) => a + b, 0);
      const bonus = Math.max(0, bdFourthSubject - 2.0);
      return Math.min(5.0, (baseSum + bonus) / bdGrades.length);
    }
    const sum = bdGrades.reduce((a, b) => a + b, 0);
    return bdGrades.length > 0 ? sum / bdGrades.length : 0;
  }, [bdLevel, bdGrades, bdFourthSubject]);

  // Study Abroad Cost Calculator State
  const [abroadCountry, setAbroadCountry] = useState<Exclude<CountryCode, 'BD' | 'GLOBAL'>>('DE');
  const estimate = STUDY_ABROAD_ESTIMATES[abroadCountry];
  const [tuitionUSD, setTuitionUSD] = useState<number>(estimate.annualTuitionUSD);
  const [rentUSD, setRentUSD] = useState<number>(estimate.monthlyRentUSD);
  const [foodUSD, setFoodUSD] = useState<number>(estimate.monthlyFoodUSD);
  const [transportUSD, setTransportUSD] = useState<number>(estimate.monthlyTransportUSD);
  const [displayCurrency, setDisplayCurrency] = useState<string>('BDT');

  const currencyRate =
    COUNTRIES.find((c) => c.currency === displayCurrency)?.rateFromUSD || 1;
  const monthlyLivingUSD = rentUSD + foodUSD + transportUSD;
  const annualTotalUSD = tuitionUSD + monthlyLivingUSD * 12;

  // Daily Life Tools State
  const [monthlyIncome, setMonthlyIncome] = useState<number>(15000);
  const [expenses, setExpenses] = useState<{ id: string; label: string; amount: number }[]>([
    { id: 'e1', label: 'Accommodation / Mess', amount: 6500 },
    { id: 'e2', label: 'Food & Groceries', amount: 4500 },
    { id: 'e3', label: 'Internet & Study Materials', amount: 1200 },
  ]);
  const [newExpLabel, setNewExpLabel] = useState('');
  const [newExpAmount, setNewExpAmount] = useState('');
  const [convUSD, setConvUSD] = useState<number>(100);
  const [unitMeters, setUnitMeters] = useState<number>(1000);

  const handleCountryChange = (code: Exclude<CountryCode, 'BD' | 'GLOBAL'>) => {
    setAbroadCountry(code);
    const next = STUDY_ABROAD_ESTIMATES[code];
    setTuitionUSD(next.annualTuitionUSD);
    setRentUSD(next.monthlyRentUSD);
    setFoodUSD(next.monthlyFoodUSD);
    setTransportUSD(next.monthlyTransportUSD);
    trackToolUsage('Study Abroad Cost Calculator');
  };

  return (
    <PageTransition>
      <SEO
        title="Calculators & Daily Life Tools"
        description="Global US/UK/ECTS GPA Calculator, Bangladesh SSC/HSC/Diploma/BSc GPA Calculator, Study Abroad Cost Estimator, and Student Budget Planner."
        path="/calculators"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-horizon-text">
              Calculators & Daily Life Tools
            </h1>
            <p className="mt-1 text-sm text-horizon-subtext">
              Configurable global grading scales, Bangladesh GPA/CGPA, study abroad cost estimator, and daily student utilities.
            </p>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-horizon-border pb-3">
          {[
            { id: 'global-gpa', label: 'Global GPA & CGPA', icon: GraduationCap },
            { id: 'bd-gpa', label: 'Bangladesh SSC/HSC/BSc', icon: Calculator },
            { id: 'abroad-cost', label: 'Study Abroad Cost', icon: DollarSign },
            { id: 'daily-life', label: 'Daily Life & Budget', icon: Scale },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as CalcTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? 'bg-horizon-primary text-white'
                    : 'bg-horizon-surface text-horizon-subtext hover:bg-horizon-muted hover:text-horizon-text'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: GLOBAL GPA */}
        {tab === 'global-gpa' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-horizon-text">
                  Configurable Semester & Cumulative GPA
                </h2>
                <div className="flex items-center gap-2">
                  <select
                    value={scaleKey}
                    onChange={(e) => setScaleKey(e.target.value)}
                    className="rounded-lg border border-horizon-border bg-horizon-muted px-3 py-1.5 text-xs font-medium text-horizon-text"
                  >
                    {Object.entries(DEFAULT_SCALES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                    <option value="CUSTOM">Custom Scale</option>
                  </select>
                  {scaleKey === 'CUSTOM' && (
                    <input
                      type="number"
                      step="0.5"
                      min="4"
                      max="100"
                      value={customMaxScale}
                      onChange={(e) => setCustomMaxScale(Number(e.target.value))}
                      className="w-20 rounded-lg border border-horizon-border bg-horizon-muted px-2 py-1.5 font-mono text-xs text-horizon-text"
                      aria-label="Custom Max Scale"
                    />
                  )}
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {courses.map((course) => (
                  <div key={course.id} className="grid grid-cols-12 items-center gap-2">
                    <input
                      type="text"
                      value={course.name}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((c) => (c.id === course.id ? { ...c, name: e.target.value } : c))
                        )
                      }
                      placeholder="Course name"
                      className="col-span-5 rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
                    />
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={course.credits}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((c) =>
                            c.id === course.id ? { ...c, credits: Number(e.target.value) } : c
                          )
                        )
                      }
                      className="col-span-3 rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-xs text-horizon-text"
                      placeholder="Credits"
                    />
                    {scaleKey !== 'CUSTOM' ? (
                      <select
                        value={course.gradePoint}
                        onChange={(e) =>
                          setCourses((prev) =>
                            prev.map((c) =>
                              c.id === course.id ? { ...c, gradePoint: Number(e.target.value) } : c
                            )
                          )
                        }
                        className="col-span-3 rounded-lg border border-horizon-border bg-horizon-bg px-2 py-2 font-mono text-xs text-horizon-text"
                      >
                        {DEFAULT_SCALES[scaleKey].grades.map((g) => (
                          <option key={g.label} value={g.point}>
                            {g.label} ({g.point})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        step="0.1"
                        max={customMaxScale}
                        min="0"
                        value={course.gradePoint}
                        onChange={(e) =>
                          setCourses((prev) =>
                            prev.map((c) =>
                              c.id === course.id ? { ...c, gradePoint: Number(e.target.value) } : c
                            )
                          )
                        }
                        className="col-span-3 rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-xs text-horizon-text"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setCourses((prev) => prev.filter((c) => c.id !== course.id))}
                      className="col-span-1 flex justify-center text-horizon-subtext hover:text-red-500"
                      aria-label="Remove course"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setCourses((prev) => [
                    ...prev,
                    { id: String(Date.now()), name: `Course ${prev.length + 1}`, credits: 3, gradePoint: 3.5 },
                  ])
                }
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-horizon-border bg-horizon-muted px-3 py-1.5 text-xs font-semibold text-horizon-text hover:border-horizon-primary"
              >
                <Plus className="h-3.5 w-3.5" /> Add Course
              </button>

              <div className="mt-6 grid gap-4 border-t border-horizon-border pt-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-horizon-subtext">
                    Previous Cumulative GPA
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={prevCgpa}
                    onChange={(e) => setPrevCgpa(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-horizon-subtext">
                    Previous Completed Credits
                  </label>
                  <input
                    type="number"
                    value={prevCredits}
                    onChange={(e) => setPrevCredits(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                  />
                </div>
              </div>
            </div>

            {/* Result & UK/ECTS Reference */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-wider text-horizon-subtext">
                  Calculated Results
                </p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-horizon-primary/10 p-4">
                    <p className="text-xs text-horizon-subtext">Semester GPA</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-horizon-primary">
                      {semesterStats.semesterGpa.toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-horizon-emerald/10 p-4">
                    <p className="text-xs text-horizon-subtext">Cumulative GPA</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-horizon-emerald">
                      {semesterStats.cumulativeGpa.toFixed(2)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addGpaRecord({
                      label: `Semester (${scaleKey})`,
                      system: scaleKey,
                      gpa: Number(semesterStats.cumulativeGpa.toFixed(2)),
                      credits: semesterStats.cumulativeCredits,
                    });
                    trackToolUsage('Global GPA Calculator');
                  }}
                  className="mt-4 w-full rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Save to My GPA History
                </button>
              </div>

              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
                <h3 className="font-display text-sm font-bold text-horizon-text">
                  UK Honours & ECTS Conversion Guidance
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs text-horizon-subtext">
                  <li><span className="font-mono font-semibold text-horizon-text">First-Class (70%+)</span> ≈ US 3.7–4.0 / ECTS A</li>
                  <li><span className="font-mono font-semibold text-horizon-text">Upper Second 2:1 (60–69%)</span> ≈ US 3.3–3.6 / ECTS B</li>
                  <li><span className="font-mono font-semibold text-horizon-text">Lower Second 2:2 (50–59%)</span> ≈ US 2.7–3.2 / ECTS C</li>
                  <li><span className="font-mono font-semibold text-horizon-text">ECTS Full Year</span> = 60 ECTS credits (30/semester)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BANGLADESH GPA & CGPA */}
        {tab === 'bd-gpa' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-horizon-text">
                  Bangladesh GPA & CGPA Calculator
                </h2>
                <div className="flex gap-2">
                  {(['SSC', 'HSC', 'Diploma', 'BSc'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setBdLevel(lvl);
                        setBdGrades(
                          lvl === 'SSC' || lvl === 'HSC'
                            ? [5.0, 5.0, 4.0, 5.0, 4.0, 5.0]
                            : [3.75, 3.5, 4.0, 3.25]
                        );
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        bdLevel === lvl
                          ? 'bg-horizon-emerald text-white'
                          : 'bg-horizon-muted text-horizon-text'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {bdGrades.map((g, idx) => (
                  <div key={idx}>
                    <label className="block text-xs text-horizon-subtext">
                      {bdLevel === 'Diploma' || bdLevel === 'BSc'
                        ? `Semester ${idx + 1} GPA`
                        : `Subject ${idx + 1} Point`}
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="0"
                      max={bdLevel === 'SSC' || bdLevel === 'HSC' ? 5 : 4}
                      value={g}
                      onChange={(e) =>
                        setBdGrades((prev) =>
                          prev.map((val, i) => (i === idx ? Number(e.target.value) : val))
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                    />
                  </div>
                ))}
              </div>

              {(bdLevel === 'SSC' || bdLevel === 'HSC') && (
                <div className="mt-4 max-w-xs">
                  <label className="block text-xs font-medium text-horizon-subtext">
                    4th (Optional) Subject Grade Point (Bonus above 2.00)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="5"
                    value={bdFourthSubject}
                    onChange={(e) => setBdFourthSubject(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-horizon-subtext">
                Bangladesh {bdLevel} Result
              </p>
              <p className="mt-3 font-mono text-4xl font-bold text-horizon-emerald">
                {bdGpa.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-horizon-subtext">
                Scale: Out of {bdLevel === 'SSC' || bdLevel === 'HSC' ? '5.00' : '4.00'}
              </p>
              <button
                type="button"
                onClick={() => {
                  addGpaRecord({
                    label: `Bangladesh ${bdLevel}`,
                    system: bdLevel,
                    gpa: Number(bdGpa.toFixed(2)),
                    credits: bdGrades.length,
                  });
                  trackToolUsage('Bangladesh GPA Calculator');
                }}
                className="mt-5 w-full rounded-xl bg-horizon-emerald px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-600"
              >
                Save {bdLevel} Result
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: STUDY ABROAD COST CALCULATOR */}
        {tab === 'abroad-cost' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-horizon-text">
                  Study Abroad Cost Estimator
                </h2>
                <div className="flex gap-2">
                  <select
                    value={abroadCountry}
                    onChange={(e) =>
                      handleCountryChange(e.target.value as Exclude<CountryCode, 'BD' | 'GLOBAL'>)
                    }
                    className="rounded-lg border border-horizon-border bg-horizon-muted px-3 py-1.5 text-xs font-medium text-horizon-text"
                  >
                    {Object.keys(STUDY_ABROAD_ESTIMATES).map((code) => (
                      <option key={code} value={code}>
                        {COUNTRIES.find((c) => c.code === code)?.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={displayCurrency}
                    onChange={(e) => setDisplayCurrency(e.target.value)}
                    className="rounded-lg border border-horizon-border bg-horizon-muted px-3 py-1.5 text-xs font-medium text-horizon-text"
                  >
                    {['BDT', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'].map((cur) => (
                      <option key={cur} value={cur}>
                        Display: {cur}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-horizon-subtext">
                    Annual University Tuition (USD) — <span className="text-amber-600">Estimated</span>
                  </label>
                  <input
                    type="number"
                    value={tuitionUSD}
                    onChange={(e) => setTuitionUSD(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-horizon-subtext">
                    Monthly Accommodation (USD) — <span className="text-amber-600">Estimated</span>
                  </label>
                  <input
                    type="number"
                    value={rentUSD}
                    onChange={(e) => setRentUSD(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-horizon-subtext">
                    Monthly Food & Groceries (USD) — <span className="text-amber-600">Estimated</span>
                  </label>
                  <input
                    type="number"
                    value={foodUSD}
                    onChange={(e) => setFoodUSD(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-horizon-subtext">
                    Monthly Transportation (USD) — <span className="text-amber-600">Estimated</span>
                  </label>
                  <input
                    type="number"
                    value={transportUSD}
                    onChange={(e) => setTransportUSD(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-horizon-text">
                <span>
                  <strong>Estimated vs. Official:</strong> These figures are planning estimates. Verify official visa & tuition fees at{' '}
                  <strong>{estimate.officialSourceNote}</strong>.
                </span>
                <a
                  href={estimate.officialSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-horizon-primary hover:underline"
                >
                  Official Source <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-horizon-subtext">
                Cost Breakdown ({displayCurrency})
              </p>
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-horizon-muted p-4">
                  <p className="text-xs text-horizon-subtext">Estimated Monthly Living</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-horizon-text">
                    {displayCurrency} {Math.round(monthlyLivingUSD * currencyRate).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-horizon-primary/10 p-4">
                  <p className="text-xs text-horizon-subtext">Estimated Annual Total (Tuition + 12m Living)</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-horizon-primary">
                    {displayCurrency} {Math.round(annualTotalUSD * currencyRate).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DAILY LIFE TOOLS */}
        {tab === 'daily-life' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Expense Tracker & Monthly Budget */}
            <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <h2 className="font-display text-lg font-bold text-horizon-text">
                Monthly Budget & Expense Tracker
              </h2>
              <div className="mt-3">
                <label className="text-xs text-horizon-subtext">Monthly Budget / Allowance</label>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-sm text-horizon-text"
                />
              </div>
              <div className="mt-4 space-y-2">
                {expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between rounded-lg bg-horizon-muted px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-horizon-text">{exp.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-horizon-text">
                        {exp.amount.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpenses((p) => p.filter((x) => x.id !== exp.id))}
                        className="text-horizon-subtext hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Expense item"
                  value={newExpLabel}
                  onChange={(e) => setNewExpLabel(e.target.value)}
                  className="flex-1 rounded-lg border border-horizon-border bg-horizon-bg px-3 py-1.5 text-xs text-horizon-text"
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={newExpAmount}
                  onChange={(e) => setNewExpAmount(e.target.value)}
                  className="w-28 rounded-lg border border-horizon-border bg-horizon-bg px-3 py-1.5 font-mono text-xs text-horizon-text"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newExpLabel || !newExpAmount) return;
                    setExpenses((p) => [
                      ...p,
                      { id: String(Date.now()), label: newExpLabel, amount: Number(newExpAmount) },
                    ]);
                    setNewExpLabel('');
                    setNewExpAmount('');
                  }}
                  className="rounded-lg bg-horizon-primary px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Add
                </button>
              </div>
              <div className="mt-4 flex justify-between border-t border-horizon-border pt-3 text-xs font-semibold">
                <span className="text-horizon-subtext">Remaining Balance:</span>
                <span className="font-mono text-horizon-emerald">
                  {(monthlyIncome - expenses.reduce((s, e) => s + e.amount, 0)).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Currency, Timezone, Unit & Student Discounts */}
            <div className="space-y-6">
              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-bold text-horizon-text">
                  Currency, Time Zone & Unit Converter
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs text-horizon-subtext">USD to BDT / EUR (Ref)</label>
                    <input
                      type="number"
                      value={convUSD}
                      onChange={(e) => setConvUSD(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-xs text-horizon-text"
                    />
                    <p className="mt-1 font-mono text-xs text-horizon-primary">
                      ≈ {(convUSD * 119.5).toFixed(0)} BDT • {(convUSD * 0.92).toFixed(2)} EUR
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-horizon-subtext">Meters to Feet / Miles</label>
                    <input
                      type="number"
                      value={unitMeters}
                      onChange={(e) => setUnitMeters(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-horizon-border bg-horizon-bg px-3 py-2 font-mono text-xs text-horizon-text"
                    />
                    <p className="mt-1 font-mono text-xs text-horizon-emerald">
                      {(unitMeters * 3.28084).toFixed(1)} ft • {(unitMeters / 1609.34).toFixed(2)} mi
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-3 rounded-xl bg-horizon-muted p-3 text-xs">
                  <Clock className="h-4 w-4 text-horizon-primary" />
                  <span>Dhaka (GMT+6)</span>•<span>London (GMT+0)</span>•<span>Berlin (GMT+1)</span>•<span>New York (GMT-5)</span>
                </div>
              </div>

              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
                <h2 className="font-display text-lg font-bold text-horizon-text">
                  Verified Student Discount Directory
                </h2>
                <div className="mt-3 space-y-2">
                  {STUDENT_DISCOUNTS.map((d) => (
                    <a
                      key={d.name}
                      href={d.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-horizon-border p-3 text-xs hover:border-horizon-primary"
                    >
                      <div>
                        <p className="font-semibold text-horizon-text">{d.name}</p>
                        <p className="text-horizon-subtext">{d.benefit}</p>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-horizon-primary" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};
