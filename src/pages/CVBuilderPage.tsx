import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowUp, CheckCircle2, Copy, Download, FileJson, FileText,
  ImagePlus, Plus, Printer, Save, Sparkles, Trash2, X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* World-class CV builder (analysis of Canva / Resume.io / Novoresume /
   Europass / Zety feature sets, adapted for Bangladesh + international):
   6 templates, accent colors, fonts, photo, dynamic sections with
   add/remove/reorder, skills with levels, languages, projects,
   certifications, awards, volunteer, references, personal details
   (BD format), live A4 preview with zoom, completeness meter, ATS
   score + job-description keyword match, summary/bullet helpers,
   cover letter generator, autosave draft, account save, and export
   to PDF (print), Word (.doc), TXT and JSON (with JSON import). */

type Entry = { id: string; title: string; org: string; period: string; location: string; desc: string };
type Skill = { name: string; level: number };
type Lang = { name: string; level: string };
type TemplateId = 'ats' | 'modern' | 'sidebar' | 'europass' | 'bangladesh' | 'minimal';

interface CVState {
  fullName: string; headline: string; email: string; phone: string;
  location: string; linkedin: string; github: string; portfolio: string;
  summary: string; photo: string;
  fatherName: string; motherName: string; dob: string; nationality: string;
  permanentAddress: string; maritalStatus: string;
  experience: Entry[]; education: Entry[]; projects: Entry[];
  certifications: Entry[]; awards: Entry[]; volunteer: Entry[];
  skills: Skill[]; languages: Lang[]; interests: string; references: string;
  targetRole: string; company: string;
}

const uid = () => Math.random().toString(36).slice(2, 9);
const emptyEntry = (): Entry => ({ id: uid(), title: '', org: '', period: '', location: '', desc: '' });

const EMPTY: CVState = {
  fullName: '', headline: '', email: '', phone: '', location: '',
  linkedin: '', github: '', portfolio: '', summary: '', photo: '',
  fatherName: '', motherName: '', dob: '', nationality: 'Bangladeshi',
  permanentAddress: '', maritalStatus: '',
  experience: [emptyEntry()], education: [emptyEntry()], projects: [],
  certifications: [], awards: [], volunteer: [],
  skills: [], languages: [{ name: 'Bangla', level: 'Native' }, { name: 'English', level: 'Professional' }],
  interests: '', references: '', targetRole: '', company: '',
};

const TEMPLATES: { id: TemplateId; name: string; note: string }[] = [
  { id: 'ats', name: 'ATS Classic', note: 'Safest for job portals & ATS' },
  { id: 'modern', name: 'Modern Gradient', note: 'AI gradient header' },
  { id: 'sidebar', name: 'Creative Sidebar', note: 'Color column layout' },
  { id: 'europass', name: 'Europass Blue', note: 'EU / scholarship style' },
  { id: 'bangladesh', name: 'Bangladesh Formal', note: 'Photo + personal details' },
  { id: 'minimal', name: 'Minimal Clean', note: 'Academic & research' },
];

const ACCENTS = ['#2563eb', '#7c3aed', '#0f766e', '#173b70', '#b45309', '#be123c', '#0f172a'];
const SKILL_SUGGESTIONS = [
  'Microsoft Excel', 'Microsoft Word', 'PowerPoint', 'Google Sheets', 'Python',
  'JavaScript', 'React', 'HTML/CSS', 'SQL', 'Data Analysis', 'Communication',
  'Teamwork', 'Leadership', 'Problem Solving', 'Time Management', 'Canva',
  'Photoshop', 'Video Editing', 'Digital Marketing', 'SEO', 'Content Writing',
  'Customer Support', 'Research', 'Presentation', 'Typing (Bangla & English)',
];
const ACTION_VERBS = ['Led', 'Built', 'Improved', 'Increased', 'Reduced', 'Managed', 'Designed', 'Developed', 'Organized', 'Delivered', 'Achieved', 'Automated'];
const LANG_LEVELS = ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic'];
const DRAFT_KEY = 'st_cv_draft_v2';

const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text';
const labelCls = 'mb-1 block text-[11px] font-semibold uppercase tracking-wide text-horizon-subtext';

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export const CVBuilderPage: React.FC = () => {
  const { trackToolUsage, user } = useApp();
  const [cv, setCv] = useState<CVState>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) return { ...EMPTY, ...JSON.parse(raw) };
    } catch { /* fresh */ }
    return EMPTY;
  });
  const [template, setTemplate] = useState<TemplateId>('ats');
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [font, setFont] = useState<'sans' | 'display' | 'serif'>('sans');
  const [fontScale, setFontScale] = useState(100);
  const [zoom, setZoom] = useState(100);
  const [tab, setTab] = useState<'content' | 'design' | 'ats' | 'cover'>('content');
  const [skillInput, setSkillInput] = useState('');
  const [jd, setJd] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [showPreviewMobile, setShowPreviewMobile] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(DRAFT_KEY, JSON.stringify(cv)), 400);
    return () => clearTimeout(t);
  }, [cv]);

  useEffect(() => {
    if (user) setCv((v) => ({ ...v, fullName: v.fullName || user.name, email: v.email || user.email }));
  }, [user]);

  const set = <K extends keyof CVState>(key: K, value: CVState[K]) =>
    setCv((v) => ({ ...v, [key]: value }));

  const entryOps = (key: 'experience' | 'education' | 'projects' | 'certifications' | 'awards' | 'volunteer') => ({
    add: () => set(key, [...cv[key], emptyEntry()]),
    remove: (id: string) => set(key, cv[key].filter((e) => e.id !== id)),
    move: (id: string, dir: -1 | 1) => {
      const arr = [...cv[key]];
      const i = arr.findIndex((e) => e.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      set(key, arr);
    },
    update: (id: string, field: keyof Entry, value: string) =>
      set(key, cv[key].map((e) => (e.id === id ? { ...e, [field]: value } : e))),
  });

  const addSkill = (name: string) => {
    const n = name.trim();
    if (!n || cv.skills.some((s) => s.name.toLowerCase() === n.toLowerCase())) return;
    set('skills', [...cv.skills, { name: n, level: 4 }]);
    setSkillInput('');
  };

  /* ---------- completeness + ATS analysis ---------- */
  const analysis = useMemo(() => {
    const checks: { label: string; ok: boolean; tip: string }[] = [
      { label: 'Full name', ok: !!cv.fullName.trim(), tip: 'Add your full name.' },
      { label: 'Professional headline', ok: !!cv.headline.trim(), tip: 'Add a headline, e.g. "CSE Graduate | Web Developer".' },
      { label: 'Email', ok: /@/.test(cv.email), tip: 'Add a professional email.' },
      { label: 'Phone', ok: cv.phone.trim().length >= 7, tip: 'Add your phone number.' },
      { label: 'Location', ok: !!cv.location.trim(), tip: 'Add city, country.' },
      { label: 'LinkedIn / portfolio link', ok: !!(cv.linkedin || cv.github || cv.portfolio), tip: 'Add LinkedIn, GitHub or portfolio link.' },
      { label: 'Summary (40+ words)', ok: cv.summary.trim().split(/\s+/).filter(Boolean).length >= 40, tip: 'Write a 40-80 word summary.' },
      { label: 'Experience or projects', ok: [...cv.experience, ...cv.projects].some((e) => e.title.trim()), tip: 'Add experience or a project.' },
      { label: 'Education', ok: cv.education.some((e) => e.title.trim()), tip: 'Add your education.' },
      { label: '5+ skills', ok: cv.skills.length >= 5, tip: 'List at least 5 skills.' },
      { label: 'Measurable results (numbers/%)', ok: /\d+\s*%|\b\d{2,}\b/.test(JSON.stringify(cv.experience) + JSON.stringify(cv.projects)), tip: 'Add numbers: %, users, taka, hours saved.' },
      { label: 'Action verbs', ok: ACTION_VERBS.some((v) => new RegExp(`\\b${v}`, 'i').test(JSON.stringify(cv.experience))), tip: 'Start bullets with Led, Built, Improved...' },
      { label: 'Languages', ok: cv.languages.some((l) => l.name.trim()), tip: 'Add languages with level.' },
    ];
    const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);

    const jdWords = Array.from(new Set(
      jd.toLowerCase().replace(/[^a-z0-9+#. ]/g, ' ').split(/\s+/)
        .filter((w) => w.length > 3 && !['with', 'and', 'the', 'for', 'you', 'will', 'have', 'this', 'that', 'from', 'your', 'work', 'team', 'experience', 'years', 'ability', 'skills', 'required', 'strong', 'good'].includes(w))
    )).slice(0, 60);
    const cvText = JSON.stringify(cv).toLowerCase();
    const matched = jdWords.filter((w) => cvText.includes(w));
    const missing = jdWords.filter((w) => !cvText.includes(w));
    const jdScore = jdWords.length ? Math.round((matched.length / jdWords.length) * 100) : null;
    return { checks, score, jdScore, matched, missing };
  }, [cv, jd]);

  const coverLetter = useMemo(() => {
    const role = cv.targetRole || cv.headline || 'the position';
    const company = cv.company || 'your organization';
    const topSkills = cv.skills.slice(0, 4).map((s) => s.name).join(', ');
    const edu = cv.education.find((e) => e.title)?.title || '';
    return `Dear Hiring Manager,\n\nI am writing to express my strong interest in the ${role} position at ${company}. ${cv.summary || ''}\n\n${edu ? `My academic background includes ${edu}. ` : ''}${topSkills ? `My key strengths include ${topSkills}, and I am eager to apply them to contribute to your team.` : ''}\n\nI would welcome the opportunity to discuss how my background can add value to ${company}. Thank you for your time and consideration.\n\nSincerely,\n${cv.fullName || 'Your Name'}${cv.phone ? `\n${cv.phone}` : ''}${cv.email ? `\n${cv.email}` : ''}`;
  }, [cv]);

  const plainText = () => {
    const lines: string[] = [cv.fullName, cv.headline, [cv.email, cv.phone, cv.location, cv.linkedin, cv.github, cv.portfolio].filter(Boolean).join(' | '), ''];
    if (cv.summary) lines.push('SUMMARY', cv.summary, '');
    const section = (title: string, entries: Entry[]) => {
      const filled = entries.filter((e) => e.title || e.org);
      if (!filled.length) return;
      lines.push(title.toUpperCase());
      filled.forEach((e) => {
        lines.push(`${e.title}${e.org ? ` — ${e.org}` : ''}${e.period ? ` (${e.period})` : ''}`);
        if (e.desc) lines.push(e.desc);
      });
      lines.push('');
    };
    section('Experience', cv.experience);
    section('Education', cv.education);
    section('Projects', cv.projects);
    section('Certifications', cv.certifications);
    section('Awards', cv.awards);
    section('Volunteer Experience', cv.volunteer);
    if (cv.skills.length) lines.push('SKILLS', cv.skills.map((s) => s.name).join(', '), '');
    if (cv.languages.length) lines.push('LANGUAGES', cv.languages.map((l) => `${l.name} (${l.level})`).join(', '), '');
    if (cv.interests) lines.push('INTERESTS', cv.interests, '');
    if (cv.references) lines.push('REFERENCES', cv.references, '');
    return lines.join('\n');
  };

  const saveToAccount = async () => {
    if (!cv.fullName.trim()) { setSaveStatus('Please enter your name first.'); return; }
    setSaving(true);
    const { error } = await supabase.from('cv_submissions').insert({
      user_id: user?.id ?? null,
      email: cv.email || user?.email || null,
      name: cv.fullName.trim(),
      phone: cv.phone || '',
      education: cv.education.filter((e) => e.title).map((e) => `${e.title} — ${e.org} (${e.period})`).join('; '),
      skills: cv.skills.map((s) => s.name).join(', '),
      category: TEMPLATES.find((t) => t.id === template)?.name || template,
      jobs_text: '',
    });
    setSaving(false);
    setSaveStatus(error ? `Could not save: ${error.message}` : user ? 'CV saved to your account.' : 'CV saved. Log in and save again to keep it in your account.');
    if (!error) trackToolUsage('CV Builder Save');
  };

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set('photo', String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const generateSummary = () => {
    const role = cv.headline || cv.targetRole || 'motivated student';
    const skills = cv.skills.slice(0, 3).map((s) => s.name).join(', ');
    const edu = cv.education.find((e) => e.title)?.title;
    set('summary',
      `${role} based in ${cv.location || 'Bangladesh'}${edu ? ` with a background in ${edu}` : ''}. ` +
      `${skills ? `Skilled in ${skills}. ` : ''}` +
      `Known for learning fast, working well in a team, and delivering quality work on time. ` +
      `Looking for an opportunity to grow professionally and contribute real value.`);
  };

  /* ---------- editor building blocks ---------- */
  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div><span className={labelCls}>{label}</span>{children}</div>
  );

  const EntryEditor = ({ title, k, titlePh, orgPh }: {
    title: string;
    k: 'experience' | 'education' | 'projects' | 'certifications' | 'awards' | 'volunteer';
    titlePh: string; orgPh: string;
  }) => {
    const ops = entryOps(k);
    return (
      <details className="rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card" open={k === 'experience' || k === 'education'}>
        <summary className="cursor-pointer font-display text-sm font-bold text-horizon-text">{title}</summary>
        <div className="mt-3 space-y-3">
          {cv[k].map((e) => (
            <div key={e.id} className="space-y-2 rounded-xl bg-horizon-muted/60 p-3">
              <div className="grid grid-cols-2 gap-2">
                <input className={inputCls} placeholder={titlePh} value={e.title} onChange={(ev) => ops.update(e.id, 'title', ev.target.value)} />
                <input className={inputCls} placeholder={orgPh} value={e.org} onChange={(ev) => ops.update(e.id, 'org', ev.target.value)} />
                <input className={inputCls} placeholder="Period (2023 — Present)" value={e.period} onChange={(ev) => ops.update(e.id, 'period', ev.target.value)} />
                <input className={inputCls} placeholder="Location / GPA / Link" value={e.location} onChange={(ev) => ops.update(e.id, 'location', ev.target.value)} />
              </div>
              <textarea className={inputCls} rows={3} placeholder={'Details — one bullet per line\n• Led a team of 5 and increased sales by 20%'} value={e.desc} onChange={(ev) => ops.update(e.id, 'desc', ev.target.value)} />
              <div className="flex gap-1.5">
                <button type="button" onClick={() => ops.move(e.id, -1)} className="rounded-lg border border-horizon-border px-2 py-1 text-[11px] font-semibold text-horizon-text"><ArrowUp className="h-3 w-3" /></button>
                <button type="button" onClick={() => ops.move(e.id, 1)} className="rounded-lg border border-horizon-border px-2 py-1 text-[11px] font-semibold text-horizon-text"><ArrowDown className="h-3 w-3" /></button>
                <button type="button" onClick={() => ops.remove(e.id)} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-500/40 px-2 py-1 text-[11px] font-semibold text-red-500"><Trash2 className="h-3 w-3" /> Remove</button>
              </div>
            </div>
          ))}
          <button type="button" onClick={ops.add} className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-horizon-primary/50 px-3 py-2 text-xs font-semibold text-horizon-primary">
            <Plus className="h-3.5 w-3.5" /> Add {title}
          </button>
        </div>
      </details>
    );
  };

  /* ---------- preview ---------- */
  const fontFamily = font === 'serif' ? 'Georgia, serif' : font === 'display' ? '"Plus Jakarta Sans", sans-serif' : 'Inter, sans-serif';
  const contactLine = [cv.email, cv.phone, cv.location, cv.linkedin, cv.github, cv.portfolio].filter(Boolean).join('  •  ');
  const bullets = (desc: string) => desc.split('\n').map((l) => l.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean);

  const PreviewSection = ({ title, entries }: { title: string; entries: Entry[] }) => {
    const filled = entries.filter((e) => e.title || e.org || e.desc);
    if (!filled.length) return null;
    return (
      <div className="mt-4">
        <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accent }}>{title}</h3>
        <div className="mt-1 h-px w-full" style={{ background: `${accent}55` }} />
        {filled.map((e) => (
          <div key={e.id} className="mt-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-bold text-slate-900">{e.title}{e.org ? <span className="font-semibold text-slate-600"> — {e.org}</span> : null}</p>
              <p className="text-[10px] font-semibold text-slate-500">{e.period}{e.location ? ` • ${e.location}` : ''}</p>
            </div>
            {bullets(e.desc).map((b, i) => (
              <p key={i} className="mt-0.5 pl-3 text-slate-700" style={{ textIndent: '-0.6em' }}>• {b}</p>
            ))}
          </div>
        ))}
      </div>
    );
  };

  const SkillsBlock = ({ dark = false }: { dark?: boolean }) => (
    cv.skills.length ? (
      <div className="mt-4">
        <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: dark ? '#fff' : accent }}>Skills</h3>
        <div className="mt-1 h-px w-full" style={{ background: dark ? 'rgba(255,255,255,.35)' : `${accent}55` }} />
        <div className="mt-2 space-y-1.5">
          {cv.skills.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-3">
              <span className={dark ? 'text-white' : 'text-slate-700'}>{s.name}</span>
              <span className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="h-1.5 w-4 rounded-full" style={{ background: n <= s.level ? (dark ? '#fff' : accent) : (dark ? 'rgba(255,255,255,.3)' : '#e2e8f0') }} />
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    ) : null
  );

  const LanguagesBlock = ({ dark = false }: { dark?: boolean }) => (
    cv.languages.some((l) => l.name) ? (
      <div className="mt-4">
        <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: dark ? '#fff' : accent }}>Languages</h3>
        <div className="mt-1 h-px w-full" style={{ background: dark ? 'rgba(255,255,255,.35)' : `${accent}55` }} />
        {cv.languages.filter((l) => l.name).map((l) => (
          <p key={l.name} className={`mt-1 flex justify-between ${dark ? 'text-white' : 'text-slate-700'}`}>
            <span>{l.name}</span><span className="font-semibold">{l.level}</span>
          </p>
        ))}
      </div>
    ) : null
  );

  const mainSections = (
    <>
      {cv.summary && (
        <div className="mt-4">
          <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accent }}>Professional Summary</h3>
          <div className="mt-1 h-px w-full" style={{ background: `${accent}55` }} />
          <p className="mt-1.5 leading-relaxed text-slate-700">{cv.summary}</p>
        </div>
      )}
      <PreviewSection title="Experience" entries={cv.experience} />
      <PreviewSection title="Education" entries={cv.education} />
      <PreviewSection title="Projects" entries={cv.projects} />
      <PreviewSection title="Certifications" entries={cv.certifications} />
      <PreviewSection title="Awards & Achievements" entries={cv.awards} />
      <PreviewSection title="Volunteer Experience" entries={cv.volunteer} />
    </>
  );

  const personalDetails = [
    ['Father\'s Name', cv.fatherName], ['Mother\'s Name', cv.motherName],
    ['Date of Birth', cv.dob], ['Nationality', cv.nationality],
    ['Permanent Address', cv.permanentAddress], ['Marital Status', cv.maritalStatus],
  ].filter(([, v]) => v.trim());

  const preview = (
    <div
      className="print-area mx-auto w-full max-w-[794px] bg-white text-slate-900 shadow-card"
      style={{ fontFamily, fontSize: `${12 * (fontScale / 100)}px`, minHeight: 900 }}
    >
      {template === 'sidebar' ? (
        <div className="flex min-h-[900px]">
          <aside className="w-[34%] shrink-0 p-6 text-white" style={{ background: `linear-gradient(180deg, ${accent}, #0b1220)` }}>
            {cv.photo && <img src={cv.photo} alt="" className="mb-4 h-28 w-28 rounded-2xl object-cover ring-2 ring-white/50" />}
            <h2 className="font-display text-2xl font-extrabold leading-tight">{cv.fullName || 'Your Name'}</h2>
            {cv.headline && <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-white/85">{cv.headline}</p>}
            <div className="mt-4 space-y-1 text-[11px] text-white/90">
              {[cv.email, cv.phone, cv.location, cv.linkedin, cv.github, cv.portfolio].filter(Boolean).map((c) => <p key={c} className="break-all">{c}</p>)}
            </div>
            <SkillsBlock dark />
            <LanguagesBlock dark />
            {cv.interests && <div className="mt-4"><h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]">Interests</h3><p className="mt-1 text-white/90">{cv.interests}</p></div>}
          </aside>
          <main className="flex-1 p-7">{mainSections}
            {cv.references && <div className="mt-4"><h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accent }}>References</h3><p className="mt-1 whitespace-pre-wrap text-slate-700">{cv.references}</p></div>}
          </main>
        </div>
      ) : (
        <div className={template === 'minimal' ? 'p-10' : 'p-8'}>
          {template === 'modern' ? (
            <div className="ai-gradient-bg -m-8 mb-0 flex items-center gap-5 p-8 text-white">
              {cv.photo && <img src={cv.photo} alt="" className="h-24 w-24 rounded-2xl object-cover ring-2 ring-white/60" />}
              <div>
                <h2 className="font-display text-3xl font-extrabold">{cv.fullName || 'Your Name'}</h2>
                {cv.headline && <p className="mt-0.5 text-sm font-semibold text-white/90">{cv.headline}</p>}
                <p className="mt-1.5 break-all text-[11px] text-white/85">{contactLine}</p>
              </div>
            </div>
          ) : (
            <div className={`flex items-start justify-between gap-4 border-b-[3px] pb-4 ${template === 'ats' ? 'text-center' : ''}`} style={{ borderColor: accent }}>
              <div className={template === 'ats' ? 'mx-auto' : ''}>
                <h2 className="font-display text-[26px] font-extrabold leading-tight" style={{ color: template === 'europass' ? accent : '#0f172a' }}>{cv.fullName || 'Your Name'}</h2>
                {cv.headline && <p className="mt-0.5 text-[13px] font-semibold" style={{ color: accent }}>{cv.headline}</p>}
                <p className="mt-1.5 break-all text-[11px] text-slate-600">{contactLine}</p>
              </div>
              {cv.photo && template !== 'ats' && (
                <img src={cv.photo} alt="" className="h-28 w-24 shrink-0 rounded-lg object-cover ring-1 ring-slate-200" />
              )}
            </div>
          )}
          {mainSections}
          <SkillsBlock />
          <LanguagesBlock />
          {template === 'bangladesh' && personalDetails.length > 0 && (
            <div className="mt-4">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accent }}>Personal Details</h3>
              <div className="mt-1 h-px w-full" style={{ background: `${accent}55` }} />
              <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
                {personalDetails.map(([k, v]) => (
                  <p key={k} className="text-slate-700"><span className="font-semibold text-slate-900">{k}:</span> {v}</p>
                ))}
              </div>
            </div>
          )}
          {cv.interests && (
            <div className="mt-4">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accent }}>Interests</h3>
              <p className="mt-1 text-slate-700">{cv.interests}</p>
            </div>
          )}
          {cv.references && (
            <div className="mt-4">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em]" style={{ color: accent }}>References</h3>
              <p className="mt-1 whitespace-pre-wrap text-slate-700">{cv.references}</p>
            </div>
          )}
          {(template === 'bangladesh' || template === 'europass') && cv.fullName && (
            <p className="mt-8 text-slate-600">I hereby declare that the information above is true and correct.<br /><br />Signature: <span className="font-semibold text-slate-900">{cv.fullName}</span></p>
          )}
        </div>
      )}
    </div>
  );

  /* ---------- page ---------- */
  const fileBase = (cv.fullName || 'student-tools-cv').trim().replace(/\s+/g, '-').toLowerCase();
  const tabBtn = (id: typeof tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-muted text-horizon-text hover:bg-horizon-border/60'}`}
    >
      {label}
    </button>
  );

  return (
    <PageTransition>
      <SEO
        title="CV & Resume Builder — ATS, Europass, Bangladesh"
        description="Build a world-class CV free: 6 templates, live A4 preview, ATS score, job keyword match, cover letter, PDF/Word/TXT export and account save."
        path="/cv-builder"
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="no-print flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-horizon-text">
              CV & Resume <span className="ai-gradient-text">Builder</span>
            </h1>
            <p className="mt-1 max-w-xl text-sm text-horizon-subtext">
              6 world templates, live A4 preview, ATS score, job keyword match and cover letter — free, with autosave.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={saving} onClick={() => void saveToAccount()} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-text disabled:opacity-60">
              <Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save to Account'}
            </button>
            <button type="button" onClick={() => { trackToolUsage('CV Builder PDF Export'); window.print(); }} className="inline-flex items-center gap-1.5 rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white">
              <Printer className="h-4 w-4" /> Download PDF
            </button>
          </div>
        </div>

        {/* completeness */}
        <div className="no-print mt-4 rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold text-horizon-text">
            <span>CV completeness</span><span>{analysis.score}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-horizon-muted">
            <div className="ai-gradient-bg h-full rounded-full transition-all duration-500" style={{ width: `${analysis.score}%` }} />
          </div>
          {saveStatus && (
            <p className="mt-2 text-xs text-horizon-primary">{saveStatus}{' '}
              {!user && <Link to="/auth" className="font-semibold hover:underline">Log in</Link>}
            </p>
          )}
        </div>

        <div className="no-print mt-4 flex flex-wrap gap-2">
          {tabBtn('content', '✏️ Content')}
          {tabBtn('design', '🎨 Design & Templates')}
          {tabBtn('ats', `🎯 ATS Check (${analysis.score}%)`)}
          {tabBtn('cover', '✉️ Cover Letter')}
          <button type="button" onClick={() => setShowPreviewMobile((v) => !v)} className="rounded-full bg-horizon-muted px-3.5 py-1.5 text-xs font-semibold text-horizon-text lg:hidden">
            {showPreviewMobile ? 'Hide Preview' : '👁 Preview'}
          </button>
        </div>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-12">
          {/* ------- editor column ------- */}
          <div className="no-print space-y-4 lg:col-span-5">
            {tab === 'content' && (
              <>
                <details className="rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card" open>
                  <summary className="cursor-pointer font-display text-sm font-bold text-horizon-text">Personal Information</summary>
                  <div className="mt-3 space-y-3">
                    <div className="flex items-center gap-3">
                      {cv.photo
                        ? <img src={cv.photo} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                        : <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-horizon-muted text-horizon-subtext"><ImagePlus className="h-6 w-6" /></div>}
                      <div className="space-y-1.5">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-horizon-border px-3 py-1.5 text-xs font-semibold text-horizon-text">
                          <ImagePlus className="h-3.5 w-3.5" /> Upload Photo
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
                        </label>
                        {cv.photo && <button type="button" onClick={() => set('photo', '')} className="ml-2 text-xs font-semibold text-red-500">Remove</button>}
                        <p className="text-[11px] text-horizon-subtext">Photo shows in Modern, Sidebar, Europass & Bangladesh templates.</p>
                      </div>
                    </div>
                    <Field label="Full Name"><input className={inputCls} value={cv.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="e.g. Md Shahriar Hossain Emon" /></Field>
                    <Field label="Professional Headline"><input className={inputCls} value={cv.headline} onChange={(e) => set('headline', e.target.value)} placeholder="e.g. CSE Graduate | Web Developer" /></Field>
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Email"><input className={inputCls} value={cv.email} onChange={(e) => set('email', e.target.value)} placeholder="you@email.com" /></Field>
                      <Field label="Phone"><input className={inputCls} value={cv.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+880 1XXX-XXXXXX" /></Field>
                      <Field label="Location"><input className={inputCls} value={cv.location} onChange={(e) => set('location', e.target.value)} placeholder="Gazipur, Bangladesh" /></Field>
                      <Field label="LinkedIn"><input className={inputCls} value={cv.linkedin} onChange={(e) => set('linkedin', e.target.value)} placeholder="linkedin.com/in/you" /></Field>
                      <Field label="GitHub"><input className={inputCls} value={cv.github} onChange={(e) => set('github', e.target.value)} placeholder="github.com/you" /></Field>
                      <Field label="Portfolio / Website"><input className={inputCls} value={cv.portfolio} onChange={(e) => set('portfolio', e.target.value)} placeholder="your-site.com" /></Field>
                    </div>
                    <Field label="Professional Summary">
                      <textarea className={inputCls} rows={4} value={cv.summary} onChange={(e) => set('summary', e.target.value)} placeholder="2-3 sentences: who you are, your strengths, what you want next." />
                    </Field>
                    <button type="button" onClick={generateSummary} className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 px-3 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
                      <Sparkles className="h-3.5 w-3.5" /> Generate summary draft
                    </button>
                  </div>
                </details>

                <EntryEditor title="Work Experience" k="experience" titlePh="Job Title" orgPh="Company" />
                <EntryEditor title="Education" k="education" titlePh="Degree (BSc in CSE)" orgPh="University / College" />
                <EntryEditor title="Projects" k="projects" titlePh="Project Name" orgPh="Tools / Link" />
                <EntryEditor title="Certifications" k="certifications" titlePh="Certificate Name" orgPh="Issuer" />
                <EntryEditor title="Awards & Achievements" k="awards" titlePh="Award Name" orgPh="Organization" />
                <EntryEditor title="Volunteer Experience" k="volunteer" titlePh="Role" orgPh="Organization" />

                <details className="rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card" open>
                  <summary className="cursor-pointer font-display text-sm font-bold text-horizon-text">Skills</summary>
                  <div className="mt-3 space-y-3">
                    <div className="flex gap-2">
                      <input className={inputCls} value={skillInput} onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); } }}
                        placeholder="Type a skill and press Enter" />
                      <button type="button" onClick={() => addSkill(skillInput)} className="shrink-0 rounded-xl bg-horizon-primary px-3 text-xs font-semibold text-white">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SKILL_SUGGESTIONS.filter((s) => !cv.skills.some((x) => x.name === s)).slice(0, 14).map((s) => (
                        <button key={s} type="button" onClick={() => addSkill(s)} className="rounded-full bg-horizon-muted px-2.5 py-1 text-[11px] font-medium text-horizon-text hover:bg-horizon-border/60">+ {s}</button>
                      ))}
                    </div>
                    {cv.skills.map((s) => (
                      <div key={s.name} className="flex items-center gap-2 rounded-xl bg-horizon-muted/60 px-3 py-2">
                        <span className="flex-1 text-xs font-semibold text-horizon-text">{s.name}</span>
                        <span className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button key={n} type="button" aria-label={`${s.name} level ${n}`}
                              onClick={() => set('skills', cv.skills.map((x) => x.name === s.name ? { ...x, level: n } : x))}
                              className="h-2.5 w-5 rounded-full" style={{ background: n <= s.level ? accent : '#cbd5e1' }} />
                          ))}
                        </span>
                        <button type="button" onClick={() => set('skills', cv.skills.filter((x) => x.name !== s.name))} className="text-red-500"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                  </div>
                </details>

                <details className="rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card">
                  <summary className="cursor-pointer font-display text-sm font-bold text-horizon-text">Languages, Interests & References</summary>
                  <div className="mt-3 space-y-3">
                    {cv.languages.map((l, i) => (
                      <div key={i} className="flex gap-2">
                        <input className={inputCls} value={l.name} placeholder="Language" onChange={(e) => set('languages', cv.languages.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
                        <select className={inputCls} value={l.level} onChange={(e) => set('languages', cv.languages.map((x, j) => j === i ? { ...x, level: e.target.value } : x))}>
                          {LANG_LEVELS.map((lv) => <option key={lv}>{lv}</option>)}
                        </select>
                        <button type="button" onClick={() => set('languages', cv.languages.filter((_, j) => j !== i))} className="shrink-0 text-red-500"><X className="h-4 w-4" /></button>
                      </div>
                    ))}
                    <button type="button" onClick={() => set('languages', [...cv.languages, { name: '', level: 'Intermediate' }])} className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-horizon-primary/50 px-3 py-2 text-xs font-semibold text-horizon-primary"><Plus className="h-3.5 w-3.5" /> Add Language</button>
                    <Field label="Interests"><input className={inputCls} value={cv.interests} onChange={(e) => set('interests', e.target.value)} placeholder="Reading, Football, Photography" /></Field>
                    <Field label="References"><textarea className={inputCls} rows={3} value={cv.references} onChange={(e) => set('references', e.target.value)} placeholder={'Name — Title, Organization, Phone/Email\n(or write: Available upon request)'} /></Field>
                  </div>
                </details>

                <details className="rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card">
                  <summary className="cursor-pointer font-display text-sm font-bold text-horizon-text">Personal Details (Bangladesh / Europass)</summary>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Field label="Father's Name"><input className={inputCls} value={cv.fatherName} onChange={(e) => set('fatherName', e.target.value)} /></Field>
                    <Field label="Mother's Name"><input className={inputCls} value={cv.motherName} onChange={(e) => set('motherName', e.target.value)} /></Field>
                    <Field label="Date of Birth"><input className={inputCls} value={cv.dob} onChange={(e) => set('dob', e.target.value)} placeholder="01 Jan 2002" /></Field>
                    <Field label="Nationality"><input className={inputCls} value={cv.nationality} onChange={(e) => set('nationality', e.target.value)} /></Field>
                    <Field label="Permanent Address"><input className={inputCls} value={cv.permanentAddress} onChange={(e) => set('permanentAddress', e.target.value)} /></Field>
                    <Field label="Marital Status"><input className={inputCls} value={cv.maritalStatus} onChange={(e) => set('maritalStatus', e.target.value)} placeholder="Single / Married" /></Field>
                  </div>
                  <p className="mt-2 text-[11px] text-horizon-subtext">Only filled fields appear, and only in the Bangladesh Formal template. Leave blank for international applications.</p>
                </details>
              </>
            )}

            {tab === 'design' && (
              <div className="space-y-4 rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card">
                <p className="font-display text-sm font-bold text-horizon-text">Template</p>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATES.map((t) => (
                    <button key={t.id} type="button" onClick={() => setTemplate(t.id)}
                      className={`rounded-2xl border p-3 text-left transition-all ${template === t.id ? 'border-violet-500 bg-violet-500/10 shadow-md shadow-violet-500/20' : 'border-horizon-border hover:border-horizon-primary/50'}`}>
                      <span className="ai-gradient-bg mb-2 block h-2.5 w-10 rounded-full" />
                      <span className="block text-xs font-bold text-horizon-text">{t.name}</span>
                      <span className="block text-[11px] text-horizon-subtext">{t.note}</span>
                    </button>
                  ))}
                </div>
                <p className="font-display text-sm font-bold text-horizon-text">Accent Color</p>
                <div className="flex flex-wrap gap-2">
                  {ACCENTS.map((c) => (
                    <button key={c} type="button" aria-label={`Accent ${c}`} onClick={() => setAccent(c)}
                      className={`h-9 w-9 rounded-full transition-transform hover:scale-110 ${accent === c ? 'ring-2 ring-offset-2 ring-violet-500' : ''}`} style={{ background: c }} />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Font">
                    <select className={inputCls} value={font} onChange={(e) => setFont(e.target.value as typeof font)}>
                      <option value="sans">Inter (Modern)</option>
                      <option value="display">Plus Jakarta (Bold)</option>
                      <option value="serif">Georgia (Classic)</option>
                    </select>
                  </Field>
                  <Field label={`Text Size ${fontScale}%`}>
                    <input type="range" min={85} max={115} value={fontScale} onChange={(e) => setFontScale(Number(e.target.value))} className="w-full accent-violet-600" />
                  </Field>
                  <Field label={`Preview Zoom ${zoom}%`}>
                    <input type="range" min={60} max={110} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-violet-600" />
                  </Field>
                </div>
                <div className="border-t border-horizon-border pt-3">
                  <p className="font-display text-sm font-bold text-horizon-text">Export & Backup</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => download(`${fileBase}.doc`, `<html><head><meta charset="utf-8"></head><body>${plainText().split('\n').map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;') || '&nbsp;'}</p>`).join('')}</body></html>`, 'application/msword')} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text"><Download className="h-3.5 w-3.5" /> Word (.doc)</button>
                    <button type="button" onClick={() => download(`${fileBase}.txt`, plainText(), 'text/plain')} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text"><FileText className="h-3.5 w-3.5" /> TXT (ATS plain)</button>
                    <button type="button" onClick={() => download(`${fileBase}.json`, JSON.stringify(cv, null, 2), 'application/json')} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text"><FileJson className="h-3.5 w-3.5" /> Backup JSON</button>
                    <button type="button" onClick={() => importRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text">Import JSON</button>
                    <input ref={importRef} type="file" accept="application/json" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      f.text().then((t) => { try { setCv({ ...EMPTY, ...JSON.parse(t) }); setSaveStatus('CV imported from backup.'); } catch { setSaveStatus('That file is not a valid CV backup.'); } });
                    }} />
                    <button type="button" onClick={() => { if (window.confirm('Clear the whole CV draft?')) { setCv(EMPTY); localStorage.removeItem(DRAFT_KEY); } }} className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 px-3 py-2 text-xs font-semibold text-red-500"><Trash2 className="h-3.5 w-3.5" /> Clear Draft</button>
                  </div>
                  <p className="mt-2 text-[11px] text-horizon-subtext">Draft autosaves in this browser. PDF: use Download PDF and choose "Save as PDF" — the preview page prints exactly.</p>
                </div>
              </div>
            )}

            {tab === 'ats' && (
              <div className="space-y-4 rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card">
                <div className="flex items-center gap-4">
                  <div className="ai-gradient-bg flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold text-white shadow-lg shadow-violet-500/40">{analysis.score}%</div>
                  <div>
                    <p className="font-display text-sm font-bold text-horizon-text">ATS Readiness Score</p>
                    <p className="text-xs text-horizon-subtext">Based on completeness, contact info, skills, action verbs and measurable results.</p>
                  </div>
                </div>
                <ul className="space-y-1.5">
                  {analysis.checks.map((c) => (
                    <li key={c.label} className="flex items-start gap-2 text-xs">
                      {c.ok
                        ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        : <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />}
                      <span className="text-horizon-text"><strong>{c.label}</strong>{!c.ok && <span className="text-horizon-subtext"> — {c.tip}</span>}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-horizon-border pt-3">
                  <p className="font-display text-sm font-bold text-horizon-text">Job Description Keyword Match</p>
                  <textarea className={`${inputCls} mt-2`} rows={5} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job description here to see how well your CV matches its keywords..." />
                  {analysis.jdScore !== null && (
                    <div className="mt-2 space-y-2">
                      <p className="text-xs font-semibold text-horizon-text">Keyword match: <span className="ai-gradient-text text-base font-extrabold">{analysis.jdScore}%</span> ({analysis.matched.length} matched)</p>
                      {analysis.missing.length > 0 && (
                        <>
                          <p className="text-[11px] text-horizon-subtext">Missing keywords — click to add as a skill only if you truly have it:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {analysis.missing.slice(0, 18).map((w) => (
                              <button key={w} type="button" onClick={() => addSkill(w)} className="rounded-full bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-600 dark:text-red-300">+ {w}</button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <div className="border-t border-horizon-border pt-3">
                  <p className="font-display text-sm font-bold text-horizon-text">Strong Bullet Starters</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ACTION_VERBS.map((v) => <span key={v} className="rounded-full bg-horizon-muted px-2.5 py-1 text-[11px] font-medium text-horizon-text">{v}</span>)}
                  </div>
                  <p className="mt-2 text-[11px] text-horizon-subtext">Example: "Automated weekly reports, saving 5 hours every week."</p>
                </div>
              </div>
            )}

            {tab === 'cover' && (
              <div className="space-y-3 rounded-2xl border border-horizon-border bg-horizon-surface p-4 shadow-card">
                <p className="font-display text-sm font-bold text-horizon-text">Cover Letter Generator</p>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Target Role"><input className={inputCls} value={cv.targetRole} onChange={(e) => set('targetRole', e.target.value)} placeholder="e.g. Junior Web Developer" /></Field>
                  <Field label="Company / University"><input className={inputCls} value={cv.company} onChange={(e) => set('company', e.target.value)} placeholder="e.g. AutoJukti" /></Field>
                </div>
                <pre className="whitespace-pre-wrap rounded-xl bg-horizon-muted p-4 font-sans text-xs leading-relaxed text-horizon-text">{coverLetter}</pre>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { void navigator.clipboard?.writeText(coverLetter); setSaveStatus('Cover letter copied.'); }} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text"><Copy className="h-3.5 w-3.5" /> Copy</button>
                  <button type="button" onClick={() => download(`${fileBase}-cover-letter.txt`, coverLetter, 'text/plain')} className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text"><Download className="h-3.5 w-3.5" /> Download TXT</button>
                </div>
              </div>
            )}
          </div>

          {/* ------- preview column ------- */}
          <div className={`lg:col-span-7 ${showPreviewMobile ? '' : 'hidden'} lg:block`}>
            <div className="no-print mb-2 flex items-center justify-between text-xs font-semibold text-horizon-subtext">
              <span>Live A4 Preview — {TEMPLATES.find((t) => t.id === template)?.name}</span>
              <span>{zoom}%</span>
            </div>
            <div className="overflow-auto rounded-2xl border border-horizon-border bg-horizon-muted/50 p-3 sm:p-5">
              <div className="cv-preview-zoom" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}>
                {preview}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
