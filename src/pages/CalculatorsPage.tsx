import React, { useMemo, useState } from 'react';
import {
  Calculator, Copy, DollarSign, GraduationCap, Plus, Save, Scale, Trash2, Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COUNTRIES, STUDY_ABROAD_ESTIMATES } from '../data/platformData';
import { CountryCode } from '../types';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* Full calculator suite: university GPA/CGPA (US, Bangladesh UGC, UK,
   ECTS, India 10, Canada 4.33), target CGPA planner, final-exam grade
   needed, Bangladesh SSC/HSC subject-wise GPA with 4th-subject bonus,
   Diploma (BTEB semester weights) CGPA, BSc year-wise CGPA, admission
   GPA checker, study-abroad total cost, budget/savings/EMI/discount,
   scientific calculator, percentage, age, BMI, unit + currency tools.
   Results save to account GPA history. */

type Tab = 'gpa' | 'bd' | 'abroad' | 'daily' | 'tools';
const uid = () => Math.random().toString(36).slice(2, 9);
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text';
const labelCls = 'mb-1 block text-[11px] font-semibold uppercase tracking-wide text-horizon-subtext';
const cardCls = 'rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card';
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : '—');

const SCALES: Record<string, { label: string; max: number; grades: { label: string; point: number }[] }> = {
  BD_UGC: { label: 'Bangladesh University (UGC 4.00)', max: 4, grades: [
    { label: 'A+ (80%+)', point: 4 }, { label: 'A (75-79%)', point: 3.75 }, { label: 'A- (70-74%)', point: 3.5 },
    { label: 'B+ (65-69%)', point: 3.25 }, { label: 'B (60-64%)', point: 3 }, { label: 'B- (55-59%)', point: 2.75 },
    { label: 'C+ (50-54%)', point: 2.5 }, { label: 'C (45-49%)', point: 2.25 }, { label: 'D (40-44%)', point: 2 }, { label: 'F (<40%)', point: 0 }] },
  US_4: { label: 'US 4.0', max: 4, grades: [
    { label: 'A', point: 4 }, { label: 'A-', point: 3.7 }, { label: 'B+', point: 3.3 }, { label: 'B', point: 3 },
    { label: 'B-', point: 2.7 }, { label: 'C+', point: 2.3 }, { label: 'C', point: 2 }, { label: 'C-', point: 1.7 },
    { label: 'D+', point: 1.3 }, { label: 'D', point: 1 }, { label: 'F', point: 0 }] },
  CANADA: { label: 'Canada 4.33', max: 4.33, grades: [
    { label: 'A+ (90%+)', point: 4.33 }, { label: 'A (85-89%)', point: 4 }, { label: 'A- (80-84%)', point: 3.67 },
    { label: 'B+ (75-79%)', point: 3.33 }, { label: 'B (70-74%)', point: 3 }, { label: 'B- (65-69%)', point: 2.67 },
    { label: 'C+ (60-64%)', point: 2.33 }, { label: 'C (55-59%)', point: 2 }, { label: 'D (50-54%)', point: 1 }, { label: 'F (<50%)', point: 0 }] },
  ECTS: { label: 'European ECTS', max: 4, grades: [
    { label: 'A Excellent', point: 4 }, { label: 'B Very Good', point: 3.5 }, { label: 'C Good', point: 3 },
    { label: 'D Satisfactory', point: 2.5 }, { label: 'E Sufficient', point: 2 }, { label: 'F Fail', point: 0 }] },
  INDIA_10: { label: 'India 10 Point', max: 10, grades: [
    { label: 'O (90%+)', point: 10 }, { label: 'A+ (80-89%)', point: 9 }, { label: 'A (70-79%)', point: 8 },
    { label: 'B+ (60-69%)', point: 7 }, { label: 'B (50-59%)', point: 6 }, { label: 'C (40-49%)', point: 5 }, { label: 'F (<40%)', point: 0 }] },
  UK: { label: 'UK Honours (Class Points)', max: 4, grades: [
    { label: 'First Class (70%+)', point: 4 }, { label: 'Upper Second 2:1 (60-69%)', point: 3.5 },
    { label: 'Lower Second 2:2 (50-59%)', point: 3 }, { label: 'Third (40-49%)', point: 2.5 }, { label: 'Fail (<40%)', point: 0 }] },
};

/* Bangladesh board grade: marks -> letter + point */
function bdGrade(marks: number): { letter: string; point: number } {
  if (marks >= 80) return { letter: 'A+', point: 5 };
  if (marks >= 70) return { letter: 'A', point: 4 };
  if (marks >= 60) return { letter: 'A-', point: 3.5 };
  if (marks >= 50) return { letter: 'B', point: 3 };
  if (marks >= 40) return { letter: 'C', point: 2 };
  if (marks >= 33) return { letter: 'D', point: 1 };
  return { letter: 'F', point: 0 };
}

const BD_PRESETS: Record<string, string[]> = {
  Science: ['Bangla', 'English', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'ICT', 'Religion', 'Bangladesh & Global Studies'],
  Humanities: ['Bangla', 'English', 'ICT', 'History', 'Geography', 'Civics', 'Economics', 'Religion', 'Bangladesh & Global Studies'],
  Business: ['Bangla', 'English', 'ICT', 'Accounting', 'Finance & Banking', 'Business Entrepreneurship', 'Mathematics', 'Religion', 'Bangladesh & Global Studies'],
};

const ResultCard = ({ title, value, sub }: { title: string; value: string; sub?: string }) => (
  <div className="ai-gradient-bg rounded-2xl p-5 text-white shadow-lg shadow-violet-500/30">
    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/85">{title}</p>
    <p className="mt-1 font-display text-4xl font-extrabold">{value}</p>
    {sub && <p className="mt-1 text-xs text-white/85">{sub}</p>}
  </div>
);

export const CalculatorsPage: React.FC = () => {
  const { addGpaRecord, gpaHistory, trackToolUsage } = useApp();
  const [tab, setTab] = useState<Tab>('gpa');
  const [copied, setCopied] = useState('');

  const copyResult = (text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(''), 2000);
  };

  /* ---- university GPA ---- */
  const [scaleKey, setScaleKey] = useState('BD_UGC');
  const scale = SCALES[scaleKey];
  const [courses, setCourses] = useState([
    { id: uid(), name: '', credits: 3, gradePoint: 4 },
    { id: uid(), name: '', credits: 3, gradePoint: 3.75 },
    { id: uid(), name: '', credits: 3, gradePoint: 3.5 },
    { id: uid(), name: '', credits: 2, gradePoint: 4 },
  ]);
  const [prevCgpa, setPrevCgpa] = useState(0);
  const [prevCredits, setPrevCredits] = useState(0);
  const sem = useMemo(() => {
    const credits = courses.reduce((s, c) => s + (+c.credits || 0), 0);
    const weighted = courses.reduce((s, c) => s + (+c.credits || 0) * (+c.gradePoint || 0), 0);
    const gpa = credits ? weighted / credits : 0;
    const cumCredits = credits + (+prevCredits || 0);
    const cgpa = cumCredits ? (weighted + (+prevCgpa || 0) * (+prevCredits || 0)) / cumCredits : 0;
    return { credits, gpa, cgpa, cumCredits };
  }, [courses, prevCgpa, prevCredits]);

  const [targetCgpa, setTargetCgpa] = useState(3.5);
  const [remainingCredits, setRemainingCredits] = useState(30);
  const neededGpa = useMemo(() => {
    const doneC = sem.cumCredits;
    const rem = +remainingCredits || 0;
    if (!rem) return 0;
    return (targetCgpa * (doneC + rem) - sem.cgpa * doneC) / rem;
  }, [targetCgpa, remainingCredits, sem]);

  const [finalCurrent, setFinalCurrent] = useState(65);
  const [finalWeightDone, setFinalWeightDone] = useState(60);
  const [finalTarget, setFinalTarget] = useState(80);
  const finalNeeded = useMemo(() => {
    const rest = 100 - finalWeightDone;
    if (rest <= 0) return 0;
    return (finalTarget - (finalCurrent * finalWeightDone) / 100) / (rest / 100);
  }, [finalCurrent, finalWeightDone, finalTarget]);

  /* ---- Bangladesh ---- */
  const [bdMode, setBdMode] = useState<'board' | 'diploma' | 'bsc' | 'admission'>('board');
  const [preset, setPreset] = useState('Science');
  const [subjects, setSubjects] = useState(BD_PRESETS.Science.map((name) => ({ id: uid(), name, marks: 80 })));
  const [fourthMarks, setFourthMarks] = useState(80);
  const board = useMemo(() => {
    const points = subjects.map((s) => bdGrade(+s.marks || 0).point);
    const failed = points.some((p) => p === 0);
    const bonus = Math.max(0, bdGrade(+fourthMarks || 0).point - 2);
    const gpa = failed || !subjects.length ? 0 : Math.min(5, (points.reduce((a, b) => a + b, 0) + bonus) / subjects.length);
    return { gpa, failed, bonus, golden: !failed && points.every((p) => p === 5) };
  }, [subjects, fourthMarks]);

  const DIPLOMA_WEIGHTS = [5, 5, 5, 10, 15, 20, 25, 15];
  const [diplomaGpas, setDiplomaGpas] = useState<number[]>(Array(8).fill(0));
  const diploma = useMemo(() => {
    let wsum = 0, total = 0;
    diplomaGpas.forEach((g, i) => { if (g > 0) { wsum += g * DIPLOMA_WEIGHTS[i]; total += DIPLOMA_WEIGHTS[i]; } });
    return { cgpa: total ? wsum / total : 0, weightDone: total };
  }, [diplomaGpas]);

  const [bscYears, setBscYears] = useState([{ gpa: 0, credits: 30 }, { gpa: 0, credits: 30 }, { gpa: 0, credits: 30 }, { gpa: 0, credits: 30 }]);
  const bscCgpa = useMemo(() => {
    const c = bscYears.reduce((s, y) => s + (y.gpa > 0 ? +y.credits || 0 : 0), 0);
    const w = bscYears.reduce((s, y) => s + (y.gpa > 0 ? y.gpa * (+y.credits || 0) : 0), 0);
    return c ? w / c : 0;
  }, [bscYears]);

  const [sscGpa, setSscGpa] = useState(5);
  const [hscGpa, setHscGpa] = useState(5);

  /* ---- abroad ---- */
  const [abroadCountry, setAbroadCountry] = useState<Exclude<CountryCode, 'BD' | 'GLOBAL'>>('DE');
  const estimate = STUDY_ABROAD_ESTIMATES[abroadCountry];
  const [tuition, setTuition] = useState(estimate.annualTuitionUSD);
  const [rent, setRent] = useState(estimate.monthlyRentUSD);
  const [food, setFood] = useState(estimate.monthlyFoodUSD);
  const [transport, setTransport] = useState(estimate.monthlyTransportUSD);
  const [otherMonthly, setOtherMonthly] = useState(100);
  const [years, setYears] = useState(2);
  const [scholarshipYear, setScholarshipYear] = useState(0);
  const [partTimeMonthly, setPartTimeMonthly] = useState(0);
  const [displayCurrency, setDisplayCurrency] = useState('BDT');
  const rate = COUNTRIES.find((c) => c.currency === displayCurrency)?.rateFromUSD || 1;
  const monthlyLiving = rent + food + transport + otherMonthly;
  const annualNet = Math.max(0, tuition - scholarshipYear) + (monthlyLiving - partTimeMonthly) * 12;
  const money = (usd: number) => `${displayCurrency} ${Math.round(usd * rate).toLocaleString()}`;

  /* ---- daily ---- */
  const [income, setIncome] = useState(15000);
  const [expenses, setExpenses] = useState([
    { id: uid(), label: 'Mess / Rent', amount: 6500 },
    { id: uid(), label: 'Food', amount: 4500 },
    { id: uid(), label: 'Internet & Books', amount: 1200 },
  ]);
  const totalExp = expenses.reduce((s, e) => s + (+e.amount || 0), 0);
  const [goalAmount, setGoalAmount] = useState(50000);
  const [goalMonthly, setGoalMonthly] = useState(3000);
  const [emiPrincipal, setEmiPrincipal] = useState(100000);
  const [emiRate, setEmiRate] = useState(10);
  const [emiMonths, setEmiMonths] = useState(12);
  const emi = useMemo(() => {
    const r = emiRate / 1200;
    if (!r || !emiMonths) return emiMonths ? emiPrincipal / emiMonths : 0;
    return (emiPrincipal * r * Math.pow(1 + r, emiMonths)) / (Math.pow(1 + r, emiMonths) - 1);
  }, [emiPrincipal, emiRate, emiMonths]);
  const [discPrice, setDiscPrice] = useState(1000);
  const [discPct, setDiscPct] = useState(20);

  /* ---- tools ---- */
  const [expr, setExpr] = useState('');
  const [exprResult, setExprResult] = useState('');
  const [exprHistory, setExprHistory] = useState<string[]>([]);
  const evalExpr = (input: string) => {
    const clean = input.replace(/\s+/g, '');
    if (!/^[0-9+\-*/().%^a-z]+$/.test(clean)) { setExprResult('Invalid expression'); return; }
    try {
      const js = clean
        .replace(/\^/g, '**')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/sin\(/g, 'Math.sin(Math.PI/180*(')
        .replace(/cos\(/g, 'Math.cos(Math.PI/180*(')
        .replace(/tan\(/g, 'Math.tan(Math.PI/180*(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/\bpi\b/g, 'Math.PI')
        .replace(/\be\b/g, 'Math.E');
      // close the extra paren opened for trig degree conversion
      const fixed = js.replace(/(Math\.(?:sin|cos|tan)\(Math\.PI\/180\*\([^)]*)\)/g, '$1))');
      const val = Function(`"use strict"; return (${fixed})`)() as number;
      const out = Number.isFinite(val) ? String(Math.round(val * 1e10) / 1e10) : 'Error';
      setExprResult(out);
      if (out !== 'Error') setExprHistory((h) => [`${input} = ${out}`, ...h].slice(0, 8));
    } catch { setExprResult('Error — check brackets'); }
  };
  const [pctPart, setPctPart] = useState(45);
  const [pctWhole, setPctWhole] = useState(60);
  const [dob, setDob] = useState('');
  const age = useMemo(() => {
    if (!dob) return null;
    const d = new Date(dob); const now = new Date();
    let y = now.getFullYear() - d.getFullYear();
    let m = now.getMonth() - d.getMonth();
    let day = now.getDate() - d.getDate();
    if (day < 0) { m--; day += 30; }
    if (m < 0) { y--; m += 12; }
    return { y, m, day };
  }, [dob]);
  const [weightKg, setWeightKg] = useState(60);
  const [heightCm, setHeightCm] = useState(165);
  const bmi = weightKg / Math.pow(heightCm / 100, 2);
  const [unitVal, setUnitVal] = useState(1);
  const [unitFrom, setUnitFrom] = useState('km');
  const UNITS: Record<string, { label: string; toBase: number; group: string }> = {
    km: { label: 'Kilometer', toBase: 1000, group: 'length' }, m: { label: 'Meter', toBase: 1, group: 'length' },
    cm: { label: 'Centimeter', toBase: 0.01, group: 'length' }, mile: { label: 'Mile', toBase: 1609.34, group: 'length' },
    foot: { label: 'Foot', toBase: 0.3048, group: 'length' }, inch: { label: 'Inch', toBase: 0.0254, group: 'length' },
    kg: { label: 'Kilogram', toBase: 1, group: 'weight' }, g: { label: 'Gram', toBase: 0.001, group: 'weight' },
    lb: { label: 'Pound', toBase: 0.4536, group: 'weight' }, ton: { label: 'Ton', toBase: 1000, group: 'weight' },
  };
  const [curAmount, setCurAmount] = useState(100);
  const [curFrom, setCurFrom] = useState('USD');
  const [curTo, setCurTo] = useState('BDT');
  const curRate = (code: string) => COUNTRIES.find((c) => c.currency === code)?.rateFromUSD || 1;

  const tabBtn = (id: Tab, label: string, Icon: React.ElementType) => (
    <button type="button" onClick={() => { setTab(id); trackToolUsage(`Calculator ${label}`); }}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext hover:bg-horizon-muted hover:text-horizon-text'}`}>
      <Icon className="h-4 w-4" /> {label}
    </button>
  );

  const saveBtn = (label: string, system: string, gpa: number, credits: number) => (
    <button type="button" onClick={() => { addGpaRecord({ label, system, gpa: Math.round(gpa * 100) / 100, credits }); trackToolUsage('GPA Save'); }}
      className="inline-flex items-center gap-1.5 rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white">
      <Save className="h-3.5 w-3.5" /> Save Result
    </button>
  );

  return (
    <PageTransition>
      <SEO title="CGPA Calculator Bangladesh — GPA, SSC/HSC, Diploma, BSc"
        description="Free CGPA/GPA calculators: Bangladesh SSC/HSC GPA with 4th subject, Diploma BTEB CGPA, BSc CGPA, university GPA (UGC/US/UK/ECTS), target planner, study abroad cost, budget and daily tools."
        path="/calculators" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-horizon-text">
          Calculators <span className="ai-gradient-text">& Daily Tools</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-horizon-subtext">
          University CGPA, Bangladesh SSC/HSC/Diploma/BSc GPA, study abroad cost, budget planner and everyday tools — results save to your account.
        </p>
        {copied && <p className="mt-2 text-xs font-semibold text-emerald-600">Copied: {copied}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          {tabBtn('gpa', 'University GPA / CGPA', GraduationCap)}
          {tabBtn('bd', 'Bangladesh SSC/HSC/Diploma/BSc', Calculator)}
          {tabBtn('abroad', 'Study Abroad Cost', DollarSign)}
          {tabBtn('daily', 'Budget & Money', Scale)}
          {tabBtn('tools', 'Daily Tools', Wrench)}
        </div>

        {tab === 'gpa' && (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
            <div className={`${cardCls} lg:col-span-2`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-horizon-text">Semester GPA Calculator</h2>
                <select className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs font-medium text-horizon-text" value={scaleKey} onChange={(e) => setScaleKey(e.target.value)}>
                  {Object.entries(SCALES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div className="mt-4 space-y-2">
                {courses.map((c) => (
                  <div key={c.id} className="grid grid-cols-12 items-center gap-2">
                    <input className={`${inputCls} col-span-5`} placeholder="Course name" value={c.name}
                      onChange={(e) => setCourses(courses.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x))} />
                    <input className={`${inputCls} col-span-2`} type="number" min={0} step={0.5} value={c.credits} aria-label="Credits"
                      onChange={(e) => setCourses(courses.map((x) => x.id === c.id ? { ...x, credits: +e.target.value } : x))} />
                    <select className={`${inputCls} col-span-4`} value={c.gradePoint}
                      onChange={(e) => setCourses(courses.map((x) => x.id === c.id ? { ...x, gradePoint: +e.target.value } : x))}>
                      {scale.grades.map((g) => <option key={g.label} value={g.point}>{g.label} — {g.point}</option>)}
                    </select>
                    <button type="button" aria-label="Remove course" onClick={() => setCourses(courses.filter((x) => x.id !== c.id))} className="col-span-1 text-red-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setCourses([...courses, { id: uid(), name: '', credits: 3, gradePoint: scale.grades[0].point }])}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-horizon-primary/50 px-3 py-2 text-xs font-semibold text-horizon-primary">
                <Plus className="h-3.5 w-3.5" /> Add Course
              </button>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-horizon-border pt-4">
                <div><span className={labelCls}>Previous CGPA</span><input className={inputCls} type="number" step={0.01} min={0} value={prevCgpa} onChange={(e) => setPrevCgpa(+e.target.value)} /></div>
                <div><span className={labelCls}>Previous Credits Done</span><input className={inputCls} type="number" min={0} value={prevCredits} onChange={(e) => setPrevCredits(+e.target.value)} /></div>
              </div>
              <div className="mt-5 border-t border-horizon-border pt-4">
                <h3 className="font-display text-sm font-bold text-horizon-text">🎯 Target CGPA Planner</h3>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div><span className={labelCls}>Target CGPA</span><input className={inputCls} type="number" step={0.01} value={targetCgpa} onChange={(e) => setTargetCgpa(+e.target.value)} /></div>
                  <div><span className={labelCls}>Remaining Credits</span><input className={inputCls} type="number" min={0} value={remainingCredits} onChange={(e) => setRemainingCredits(+e.target.value)} /></div>
                </div>
                <p className="mt-2 text-xs text-horizon-subtext">
                  {neededGpa <= 0
                    ? 'You have already reached this target. 🎉'
                    : neededGpa > scale.max
                      ? `You would need ${fmt(neededGpa)} GPA — above the ${scale.max} maximum. Lower the target or add more credits.`
                      : <>You need an average of <strong className="text-horizon-text">{fmt(neededGpa)} GPA</strong> over the next {remainingCredits} credits.</>}
                </p>
              </div>
              <div className="mt-5 border-t border-horizon-border pt-4">
                <h3 className="font-display text-sm font-bold text-horizon-text">📝 Final Exam Marks Needed</h3>
                <div className="mt-2 grid grid-cols-3 gap-3">
                  <div><span className={labelCls}>Current %</span><input className={inputCls} type="number" value={finalCurrent} onChange={(e) => setFinalCurrent(+e.target.value)} /></div>
                  <div><span className={labelCls}>Weight Done %</span><input className={inputCls} type="number" value={finalWeightDone} onChange={(e) => setFinalWeightDone(+e.target.value)} /></div>
                  <div><span className={labelCls}>Target %</span><input className={inputCls} type="number" value={finalTarget} onChange={(e) => setFinalTarget(+e.target.value)} /></div>
                </div>
                <p className="mt-2 text-xs text-horizon-subtext">
                  {finalNeeded <= 0 ? 'Target already secured. 🎉'
                    : finalNeeded > 100 ? `You would need ${fmt(finalNeeded, 1)}% in the final — not possible. Adjust the target.`
                    : <>You need <strong className="text-horizon-text">{fmt(finalNeeded, 1)}%</strong> in the remaining {100 - finalWeightDone}% to reach {finalTarget}%.</>}
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <ResultCard title="Semester GPA" value={fmt(sem.gpa)} sub={`${sem.credits} credits • ${scale.label}`} />
              <ResultCard title="Cumulative CGPA" value={fmt(sem.cgpa)} sub={`${sem.cumCredits} total credits`} />
              <div className="flex flex-wrap gap-2">
                {saveBtn(`Semester GPA (${scale.label})`, scaleKey, sem.gpa, sem.credits)}
                <button type="button" onClick={() => copyResult(`Semester GPA ${fmt(sem.gpa)}, CGPA ${fmt(sem.cgpa)} (${scale.label})`)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-text">
                  <Copy className="h-3.5 w-3.5" /> Copy Result
                </button>
              </div>
              {gpaHistory.length > 0 && (
                <div className={cardCls}>
                  <h3 className="font-display text-sm font-bold text-horizon-text">Saved Results</h3>
                  <ul className="mt-2 space-y-1.5">
                    {gpaHistory.slice(0, 6).map((r) => (
                      <li key={r.id} className="flex items-center justify-between text-xs">
                        <span className="text-horizon-subtext">{r.label}</span>
                        <strong className="text-horizon-text">{fmt(r.gpa)}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'bd' && (
          <div className="mt-6">
            <div className="flex flex-wrap gap-2">
              {([['board', 'SSC / HSC GPA'], ['diploma', 'Diploma (BTEB) CGPA'], ['bsc', 'BSc CGPA'], ['admission', 'Admission GPA Check']] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setBdMode(id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${bdMode === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-muted text-horizon-text'}`}>{label}</button>
              ))}
            </div>

            {bdMode === 'board' && (
              <div className="mt-5 grid items-start gap-6 lg:grid-cols-3">
                <div className={`${cardCls} lg:col-span-2`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-horizon-text">SSC / HSC Subject-wise GPA</h2>
                    <select className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs font-medium text-horizon-text" value={preset}
                      onChange={(e) => { setPreset(e.target.value); setSubjects(BD_PRESETS[e.target.value].map((name) => ({ id: uid(), name, marks: 80 }))); }}>
                      {Object.keys(BD_PRESETS).map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <p className="mt-1 text-xs text-horizon-subtext">Enter marks (0-100) for each main subject. Grade: 80+ A+ (5.00), 70+ A (4.00), 60+ A- (3.50), 50+ B (3.00), 40+ C (2.00), 33+ D (1.00).</p>
                  <div className="mt-4 space-y-2">
                    {subjects.map((s) => {
                      const g = bdGrade(+s.marks || 0);
                      return (
                        <div key={s.id} className="grid grid-cols-12 items-center gap-2">
                          <input className={`${inputCls} col-span-6`} value={s.name} onChange={(e) => setSubjects(subjects.map((x) => x.id === s.id ? { ...x, name: e.target.value } : x))} />
                          <input className={`${inputCls} col-span-3`} type="number" min={0} max={100} value={s.marks} aria-label={`${s.name} marks`}
                            onChange={(e) => setSubjects(subjects.map((x) => x.id === s.id ? { ...x, marks: Math.max(0, Math.min(100, +e.target.value)) } : x))} />
                          <span className={`col-span-2 text-center text-xs font-extrabold ${g.point === 0 ? 'text-red-500' : 'text-emerald-600'}`}>{g.letter} • {fmt(g.point)}</span>
                          <button type="button" aria-label="Remove subject" onClick={() => setSubjects(subjects.filter((x) => x.id !== s.id))} className="col-span-1 text-red-500"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      );
                    })}
                  </div>
                  <button type="button" onClick={() => setSubjects([...subjects, { id: uid(), name: 'New Subject', marks: 80 }])}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-horizon-primary/50 px-3 py-2 text-xs font-semibold text-horizon-primary">
                    <Plus className="h-3.5 w-3.5" /> Add Subject
                  </button>
                  <div className="mt-5 max-w-xs border-t border-horizon-border pt-4">
                    <span className={labelCls}>4th Subject Marks (bonus above D)</span>
                    <input className={inputCls} type="number" min={0} max={100} value={fourthMarks} onChange={(e) => setFourthMarks(Math.max(0, Math.min(100, +e.target.value)))} />
                    <p className="mt-1 text-[11px] text-horizon-subtext">Bonus added: +{fmt(board.bonus)} grade points, divided by {subjects.length} main subjects.</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <ResultCard title={board.failed ? 'Result: Failed a subject' : board.golden ? 'Golden GPA 5.00 🏆' : 'Your GPA'}
                    value={board.failed ? 'F' : fmt(board.gpa)} sub={board.failed ? 'A main subject below 33 means fail, regardless of others.' : `Out of 5.00 • ${preset} group`} />
                  <div className="flex flex-wrap gap-2">
                    {saveBtn(`SSC/HSC GPA (${preset})`, 'BD_BOARD', board.gpa, subjects.length)}
                    <button type="button" onClick={() => copyResult(`My SSC/HSC GPA is ${fmt(board.gpa)} out of 5.00`)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-text">
                      <Copy className="h-3.5 w-3.5" /> Copy Result
                    </button>
                  </div>
                </div>
              </div>
            )}

            {bdMode === 'diploma' && (
              <div className="mt-5 grid items-start gap-6 lg:grid-cols-3">
                <div className={`${cardCls} lg:col-span-2`}>
                  <h2 className="font-display text-lg font-bold text-horizon-text">Diploma in Engineering CGPA (BTEB)</h2>
                  <p className="mt-1 text-xs text-horizon-subtext">Enter each semester GPA. BTEB weights: 1st-3rd 5% each, 4th 10%, 5th 15%, 6th 20%, 7th 25%, 8th 15%. Leave unfinished semesters at 0.</p>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {diplomaGpas.map((g, i) => (
                      <div key={i}>
                        <span className={labelCls}>Semester {i + 1} ({DIPLOMA_WEIGHTS[i]}%)</span>
                        <input className={inputCls} type="number" step={0.01} min={0} max={4} value={g || ''}
                          placeholder="0.00" onChange={(e) => setDiplomaGpas(diplomaGpas.map((x, j) => j === i ? Math.max(0, Math.min(4, +e.target.value)) : x))} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <ResultCard title="Diploma CGPA" value={fmt(diploma.cgpa)} sub={diploma.weightDone < 100 ? `Based on ${diploma.weightDone}% weight completed so far` : 'All 8 semesters complete'} />
                  {saveBtn('Diploma CGPA (BTEB)', 'BD_DIPLOMA', diploma.cgpa, 8)}
                </div>
              </div>
            )}

            {bdMode === 'bsc' && (
              <div className="mt-5 grid items-start gap-6 lg:grid-cols-3">
                <div className={`${cardCls} lg:col-span-2`}>
                  <h2 className="font-display text-lg font-bold text-horizon-text">BSc / Honours CGPA (Year-wise)</h2>
                  <p className="mt-1 text-xs text-horizon-subtext">Enter each year's GPA and total credits. CGPA is credit-weighted.</p>
                  <div className="mt-4 space-y-2">
                    {bscYears.map((y, i) => (
                      <div key={i} className="grid grid-cols-3 items-center gap-2">
                        <span className="text-xs font-semibold text-horizon-text">Year {i + 1}</span>
                        <input className={inputCls} type="number" step={0.01} min={0} max={4} value={y.gpa || ''} placeholder="GPA"
                          onChange={(e) => setBscYears(bscYears.map((x, j) => j === i ? { ...x, gpa: +e.target.value } : x))} />
                        <input className={inputCls} type="number" min={0} value={y.credits} placeholder="Credits"
                          onChange={(e) => setBscYears(bscYears.map((x, j) => j === i ? { ...x, credits: +e.target.value } : x))} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <ResultCard title="BSc CGPA" value={fmt(bscCgpa)} sub="Credit-weighted, out of 4.00" />
                  {saveBtn('BSc CGPA', 'BD_BSC', bscCgpa, 4)}
                </div>
              </div>
            )}

            {bdMode === 'admission' && (
              <div className="mt-5 grid items-start gap-6 lg:grid-cols-3">
                <div className={`${cardCls} lg:col-span-2`}>
                  <h2 className="font-display text-lg font-bold text-horizon-text">University Admission GPA Check</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div><span className={labelCls}>SSC GPA (out of 5)</span><input className={inputCls} type="number" step={0.01} min={0} max={5} value={sscGpa} onChange={(e) => setSscGpa(+e.target.value)} /></div>
                    <div><span className={labelCls}>HSC GPA (out of 5)</span><input className={inputCls} type="number" step={0.01} min={0} max={5} value={hscGpa} onChange={(e) => setHscGpa(+e.target.value)} /></div>
                  </div>
                  <ul className="mt-4 space-y-1.5 text-xs text-horizon-subtext">
                    <li>{sscGpa + hscGpa >= 9 ? '✅' : '❌'} Total 9.00+ — strong for most public universities</li>
                    <li>{sscGpa + hscGpa >= 8 ? '✅' : '❌'} Total 8.00+ — eligible for many public university units</li>
                    <li>{sscGpa >= 3.5 && hscGpa >= 3.5 ? '✅' : '❌'} Each at least 3.50 — common minimum requirement</li>
                    <li>⚠️ Always confirm the exact requirement in the official admission circular — it changes every year.</li>
                  </ul>
                </div>
                <ResultCard title="SSC + HSC Total" value={fmt(sscGpa + hscGpa)} sub="Out of 10.00" />
              </div>
            )}
          </div>
        )}

        {tab === 'abroad' && (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
            <div className={`${cardCls} lg:col-span-2`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-horizon-text">Study Abroad Total Cost</h2>
                <select className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs font-medium text-horizon-text" value={abroadCountry}
                  onChange={(e) => {
                    const code = e.target.value as typeof abroadCountry;
                    setAbroadCountry(code);
                    const n = STUDY_ABROAD_ESTIMATES[code];
                    setTuition(n.annualTuitionUSD); setRent(n.monthlyRentUSD); setFood(n.monthlyFoodUSD); setTransport(n.monthlyTransportUSD);
                    trackToolUsage('Study Abroad Cost Calculator');
                  }}>
                  {(Object.keys(STUDY_ABROAD_ESTIMATES) as (keyof typeof STUDY_ABROAD_ESTIMATES)[]).map((code) => (
                    <option key={code} value={code}>{COUNTRIES.find((c) => c.code === code)?.name || code}</option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-xs text-horizon-subtext">Starting numbers are estimates — edit every field with your real university offer. {estimate.officialSourceNote}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {([
                  ['Tuition / Year (USD)', tuition, setTuition], ['Rent / Month (USD)', rent, setRent],
                  ['Food / Month (USD)', food, setFood], ['Transport / Month (USD)', transport, setTransport],
                  ['Other / Month (USD)', otherMonthly, setOtherMonthly], ['Course Years', years, setYears],
                  ['Scholarship / Year (USD)', scholarshipYear, setScholarshipYear],
                  ['Part-time Income / Month (USD)', partTimeMonthly, setPartTimeMonthly],
                ] as [string, number, (n: number) => void][]).map(([label, val, setter]) => (
                  <div key={label}><span className={labelCls}>{label}</span>
                    <input className={inputCls} type="number" min={0} value={val} onChange={(e) => setter(+e.target.value)} /></div>
                ))}
                <div><span className={labelCls}>Show In</span>
                  <select className={inputCls} value={displayCurrency} onChange={(e) => setDisplayCurrency(e.target.value)}>
                    {Array.from(new Set(COUNTRIES.map((c) => c.currency))).map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                {([['Tuition (after scholarship)', Math.max(0, tuition - scholarshipYear)], ['Living (12 months)', monthlyLiving * 12], ['Part-time income (12 months)', -partTimeMonthly * 12]] as [string, number][]).map(([label, val]) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs"><span className="text-horizon-subtext">{label}</span><strong className="text-horizon-text">{money(val)}</strong></div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-horizon-muted">
                      <div className="ai-gradient-bg h-full rounded-full transition-all duration-500" style={{ width: `${annualNet > 0 ? Math.min(100, Math.abs(val) / annualNet * 100) : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <ResultCard title="Cost Per Year" value={money(annualNet)} sub={`Monthly living ${money(monthlyLiving)}`} />
              <ResultCard title={`Total for ${years} Year${years > 1 ? 's' : ''}`} value={money(annualNet * years)} sub="Tuition + living − scholarship − part-time income" />
              <button type="button" onClick={() => copyResult(`Study abroad cost: ${money(annualNet)} per year, ${money(annualNet * years)} total for ${years} years`)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-text">
                <Copy className="h-3.5 w-3.5" /> Copy Result
              </button>
            </div>
          </div>
        )}

        {tab === 'daily' && (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <div className={cardCls}>
              <h2 className="font-display text-lg font-bold text-horizon-text">Monthly Budget Planner</h2>
              <div className="mt-3"><span className={labelCls}>Monthly Income / Allowance (BDT)</span>
                <input className={inputCls} type="number" min={0} value={income} onChange={(e) => setIncome(+e.target.value)} /></div>
              <div className="mt-3 space-y-2">
                {expenses.map((e) => (
                  <div key={e.id} className="flex items-center gap-2">
                    <input className={inputCls} value={e.label} onChange={(ev) => setExpenses(expenses.map((x) => x.id === e.id ? { ...x, label: ev.target.value } : x))} />
                    <input className={`${inputCls} max-w-[130px]`} type="number" min={0} value={e.amount} onChange={(ev) => setExpenses(expenses.map((x) => x.id === e.id ? { ...x, amount: +ev.target.value } : x))} />
                    <button type="button" aria-label="Remove expense" onClick={() => setExpenses(expenses.filter((x) => x.id !== e.id))} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setExpenses([...expenses, { id: uid(), label: 'New expense', amount: 0 }])}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-horizon-primary/50 px-3 py-2 text-xs font-semibold text-horizon-primary">
                <Plus className="h-3.5 w-3.5" /> Add Expense
              </button>
              <div className="mt-4 space-y-1 border-t border-horizon-border pt-3 text-sm">
                <p className="flex justify-between"><span className="text-horizon-subtext">Total expense</span><strong className="text-horizon-text">BDT {totalExp.toLocaleString()}</strong></p>
                <p className="flex justify-between"><span className="text-horizon-subtext">Left / Savings</span>
                  <strong className={income - totalExp >= 0 ? 'text-emerald-600' : 'text-red-500'}>BDT {(income - totalExp).toLocaleString()} ({income ? fmt((income - totalExp) / income * 100, 0) : 0}%)</strong></p>
                <div className="h-2.5 overflow-hidden rounded-full bg-horizon-muted">
                  <div className="ai-gradient-bg h-full rounded-full transition-all duration-500" style={{ width: `${income ? Math.min(100, totalExp / income * 100) : 0}%` }} />
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className={cardCls}>
                <h2 className="font-display text-lg font-bold text-horizon-text">🎯 Savings Goal</h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div><span className={labelCls}>Goal Amount (BDT)</span><input className={inputCls} type="number" min={0} value={goalAmount} onChange={(e) => setGoalAmount(+e.target.value)} /></div>
                  <div><span className={labelCls}>Save Per Month (BDT)</span><input className={inputCls} type="number" min={0} value={goalMonthly} onChange={(e) => setGoalMonthly(+e.target.value)} /></div>
                </div>
                <p className="mt-2 text-xs text-horizon-subtext">{goalMonthly > 0
                  ? <>You will reach BDT {goalAmount.toLocaleString()} in <strong className="text-horizon-text">{Math.ceil(goalAmount / goalMonthly)} months</strong>.</>
                  : 'Enter a monthly saving amount.'}</p>
              </div>
              <div className={cardCls}>
                <h2 className="font-display text-lg font-bold text-horizon-text">💳 EMI / Loan Calculator</h2>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div><span className={labelCls}>Amount (BDT)</span><input className={inputCls} type="number" min={0} value={emiPrincipal} onChange={(e) => setEmiPrincipal(+e.target.value)} /></div>
                  <div><span className={labelCls}>Interest % / Year</span><input className={inputCls} type="number" min={0} value={emiRate} onChange={(e) => setEmiRate(+e.target.value)} /></div>
                  <div><span className={labelCls}>Months</span><input className={inputCls} type="number" min={1} value={emiMonths} onChange={(e) => setEmiMonths(+e.target.value)} /></div>
                </div>
                <p className="mt-2 text-xs text-horizon-subtext">Monthly EMI <strong className="text-horizon-text">BDT {Math.round(emi).toLocaleString()}</strong> • Total payment BDT {Math.round(emi * emiMonths).toLocaleString()} • Interest BDT {Math.round(emi * emiMonths - emiPrincipal).toLocaleString()}</p>
              </div>
              <div className={cardCls}>
                <h2 className="font-display text-lg font-bold text-horizon-text">🏷️ Discount Calculator</h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div><span className={labelCls}>Price (BDT)</span><input className={inputCls} type="number" min={0} value={discPrice} onChange={(e) => setDiscPrice(+e.target.value)} /></div>
                  <div><span className={labelCls}>Discount %</span><input className={inputCls} type="number" min={0} max={100} value={discPct} onChange={(e) => setDiscPct(+e.target.value)} /></div>
                </div>
                <p className="mt-2 text-xs text-horizon-subtext">You pay <strong className="text-horizon-text">BDT {Math.round(discPrice * (1 - discPct / 100)).toLocaleString()}</strong> — you save BDT {Math.round(discPrice * discPct / 100).toLocaleString()}.</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'tools' && (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <div className={cardCls}>
              <h2 className="font-display text-lg font-bold text-horizon-text">Scientific Calculator</h2>
              <div className="mt-3 flex gap-2">
                <input className={`${inputCls} font-mono`} value={expr} placeholder="e.g. sqrt(144) + 15% of... try (25+35)/4"
                  onChange={(e) => setExpr(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') evalExpr(expr); }} />
                <button type="button" onClick={() => evalExpr(expr)} className="shrink-0 rounded-xl bg-horizon-primary px-5 text-sm font-bold text-white">=</button>
              </div>
              {exprResult && <p className="ai-gradient-text mt-3 font-display text-3xl font-extrabold">{exprResult}</p>}
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {['7', '8', '9', '/', 'sqrt(', '4', '5', '6', '*', '^', '1', '2', '3', '-', '(', '0', '.', 'pi', '+', ')', 'sin(', 'cos(', 'tan(', 'log(', 'ln('].map((k) => (
                  <button key={k} type="button" onClick={() => setExpr((v) => v + k)}
                    className="rounded-lg bg-horizon-muted px-2 py-2 font-mono text-xs font-semibold text-horizon-text hover:bg-horizon-border/60">{k}</button>
                ))}
                <button type="button" onClick={() => { setExpr(''); setExprResult(''); }} className="rounded-lg bg-red-500/10 px-2 py-2 text-xs font-bold text-red-500">C</button>
                <button type="button" onClick={() => setExpr((v) => v.slice(0, -1))} className="rounded-lg bg-horizon-muted px-2 py-2 text-xs font-bold text-horizon-text">⌫</button>
                <button type="button" onClick={() => evalExpr(expr)} className="ai-gradient-bg col-span-3 rounded-lg px-2 py-2 text-xs font-bold text-white">= Calculate</button>
              </div>
              <p className="mt-2 text-[11px] text-horizon-subtext">sin/cos/tan use degrees. Supports ^ power, sqrt, log, ln, pi, e.</p>
              {exprHistory.length > 0 && (
                <ul className="mt-3 space-y-1 border-t border-horizon-border pt-3 font-mono text-xs text-horizon-subtext">
                  {exprHistory.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              )}
            </div>
            <div className="space-y-6">
              <div className={cardCls}>
                <h2 className="font-display text-lg font-bold text-horizon-text">Percentage & Marks</h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div><span className={labelCls}>Marks Obtained</span><input className={inputCls} type="number" value={pctPart} onChange={(e) => setPctPart(+e.target.value)} /></div>
                  <div><span className={labelCls}>Total Marks</span><input className={inputCls} type="number" value={pctWhole} onChange={(e) => setPctWhole(+e.target.value)} /></div>
                </div>
                <p className="mt-2 text-xs text-horizon-subtext">
                  Percentage <strong className="text-horizon-text">{pctWhole ? fmt(pctPart / pctWhole * 100, 1) : '—'}%</strong>
                  {' '}• Board grade <strong className="text-horizon-text">{bdGrade(pctWhole ? pctPart / pctWhole * 100 : 0).letter} ({fmt(bdGrade(pctWhole ? pctPart / pctWhole * 100 : 0).point)})</strong>
                </p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className={cardCls}>
                  <h2 className="font-display text-base font-bold text-horizon-text">Age Calculator</h2>
                  <div className="mt-3"><span className={labelCls}>Date of Birth</span>
                    <input className={inputCls} type="date" value={dob} onChange={(e) => setDob(e.target.value)} /></div>
                  {age && <p className="mt-2 text-xs text-horizon-subtext">Age: <strong className="text-horizon-text">{age.y} years, {age.m} months, {age.day} days</strong></p>}
                </div>
                <div className={cardCls}>
                  <h2 className="font-display text-base font-bold text-horizon-text">BMI Calculator</h2>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div><span className={labelCls}>Weight (kg)</span><input className={inputCls} type="number" value={weightKg} onChange={(e) => setWeightKg(+e.target.value)} /></div>
                    <div><span className={labelCls}>Height (cm)</span><input className={inputCls} type="number" value={heightCm} onChange={(e) => setHeightCm(+e.target.value)} /></div>
                  </div>
                  <p className="mt-2 text-xs text-horizon-subtext">BMI <strong className="text-horizon-text">{fmt(bmi, 1)}</strong> — {bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy ✅' : bmi < 30 ? 'Overweight' : 'Obese'}</p>
                </div>
              </div>
              <div className={cardCls}>
                <h2 className="font-display text-base font-bold text-horizon-text">Unit Converter</h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <input className={inputCls} type="number" value={unitVal} onChange={(e) => setUnitVal(+e.target.value)} aria-label="Value" />
                  <select className={inputCls} value={unitFrom} onChange={(e) => setUnitFrom(e.target.value)}>
                    {Object.entries(UNITS).map(([k, u]) => <option key={k} value={k}>{u.label} ({k})</option>)}
                  </select>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-1.5 text-xs sm:grid-cols-3">
                  {Object.entries(UNITS).filter(([, u]) => u.group === UNITS[unitFrom].group).map(([k, u]) => (
                    <p key={k} className="rounded-lg bg-horizon-muted/60 px-2.5 py-1.5 text-horizon-text">
                      <strong>{fmt(unitVal * UNITS[unitFrom].toBase / u.toBase, 4)}</strong> {k}
                    </p>
                  ))}
                </div>
              </div>
              <div className={cardCls}>
                <h2 className="font-display text-base font-bold text-horizon-text">Currency Converter</h2>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <input className={inputCls} type="number" value={curAmount} onChange={(e) => setCurAmount(+e.target.value)} aria-label="Amount" />
                  <select className={inputCls} value={curFrom} onChange={(e) => setCurFrom(e.target.value)}>
                    {Array.from(new Set(COUNTRIES.map((c) => c.currency))).map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <select className={inputCls} value={curTo} onChange={(e) => setCurTo(e.target.value)}>
                    {Array.from(new Set(COUNTRIES.map((c) => c.currency))).map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <p className="mt-2 text-sm text-horizon-text">
                  {curAmount.toLocaleString()} {curFrom} = <strong className="ai-gradient-text text-lg font-extrabold">{fmt(curAmount / curRate(curFrom) * curRate(curTo))} {curTo}</strong>
                </p>
                <p className="mt-1 text-[11px] text-horizon-subtext">Reference rates only — check the live rate before sending money.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};
