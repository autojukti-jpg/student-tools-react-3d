import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { CheckCircle2, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const CVBuilderPage: React.FC = () => {
  const { trackToolUsage, user } = useApp();
  const [saveStatus, setSaveStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [template, setTemplate] = useState<'International ATS' | 'Bangladesh Academic'>('International ATS');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [skills, setSkills] = useState('');
  const [targetRole, setTargetRole] = useState('');

  useEffect(() => {
    if (user) {
      setFullName((v) => v || user.name);
      setEmail((v) => v || user.email);
    }
  }, [user]);

  const saveToAccount = async () => {
    if (!fullName.trim()) {
      setSaveStatus('Please enter your name first.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('cv_submissions').insert({
      user_id: user?.id ?? null,
      email: email || user?.email || null,
      name: fullName.trim(),
      phone: '',
      education,
      skills,
      category: template,
      jobs_text: '',
    });
    setSaving(false);
    setSaveStatus(
      error
        ? `Could not save: ${error.message}`
        : user
          ? 'CV saved to your account.'
          : 'CV saved. Log in and save again to keep it in your account.'
    );
    if (!error) trackToolUsage('CV Builder Save');
  };

  const suggestions = [
    summary.length < 60 ? 'Expand your summary to 2–3 concise sentences with measurable focus.' : null,
    !/\d+%|\d+/.test(experience) ? 'Add quantifiable metrics (e.g., %, users, projects) to experience.' : null,
    skills.split(',').length < 4 ? 'List at least 5–8 relevant technical or research skills.' : null,
  ].filter(Boolean);

  const coverLetter = `Dear Hiring / Admissions Committee,\n\nI am writing to express my strong interest in the ${targetRole} opportunity. As a student based in ${location}, ${summary}\n\nThrough my academic background (${education}) and practical work (${experience}), I have developed strong capabilities in ${skills}.\n\nThank you for your time and consideration.\n\nSincerely,\n${fullName}`;

  return (
    <PageTransition>
      <SEO
        title="ATS CV & Resume Builder"
        description="Build ATS-friendly international resumes and Bangladesh CVs with live preview, cover letter generator, improvement tips, and PDF export."
        path="/cv-builder"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-horizon-text">
              Professional CV & Resume Builder
            </h1>
            <p className="mt-1 text-sm text-horizon-subtext">
              ATS-friendly templates for international applications and Bangladesh CVs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value as typeof template)}
              className="rounded-xl border border-horizon-border bg-horizon-surface px-3 py-2 text-xs font-medium text-horizon-text"
            >
              <option value="International ATS">International ATS Format</option>
              <option value="Bangladesh Academic">Bangladesh CV Maker</option>
            </select>
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveToAccount()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2 text-xs font-semibold text-horizon-text hover:border-horizon-primary disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save to Account'}
            </button>
            <button
              type="button"
              onClick={() => {
                trackToolUsage('CV Builder PDF Export');
                window.print();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" /> Export PDF
            </button>
          </div>
        </div>

        {saveStatus && (
          <p className="no-print mt-3 text-xs text-horizon-primary">
            {saveStatus}{' '}
            {!user && (
              <Link to="/auth" className="font-semibold hover:underline">
                Log in
              </Link>
            )}
          </p>
        )}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Editor */}
          <div className="no-print space-y-4 rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card lg:col-span-5">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
              />
            </div>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Professional Summary"
              className="w-full rounded-xl border border-horizon-border bg-horizon-bg p-3 text-xs text-horizon-text"
            />
            <textarea
              rows={2}
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="Education"
              className="w-full rounded-xl border border-horizon-border bg-horizon-bg p-3 text-xs text-horizon-text"
            />
            <textarea
              rows={3}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Experience / Projects"
              className="w-full rounded-xl border border-horizon-border bg-horizon-bg p-3 text-xs text-horizon-text"
            />
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Skills (comma separated)"
              className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
            />
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="Target Role for Cover Letter"
              className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs text-horizon-text"
            />

            <div className="rounded-xl bg-horizon-muted p-4 text-xs">
              <p className="font-semibold text-horizon-text">ATS Improvement Suggestions</p>
              {suggestions.length === 0 ? (
                <p className="mt-1 flex items-center gap-1 text-horizon-emerald">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Your resume structure looks ATS-ready!
                </p>
              ) : (
                <ul className="mt-1 list-disc space-y-1 pl-4 text-horizon-subtext">
                  {suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Live Print-Ready Preview */}
          <div className="space-y-6 lg:col-span-7">
            <div className="print-area rounded-2xl border border-horizon-border bg-white p-8 text-slate-900 shadow-card">
              <div className="border-b-2 border-slate-800 pb-3">
                <h2 className="font-display text-2xl font-bold">{fullName}</h2>
                <p className="text-xs text-slate-600">
                  {email} • {location} • {template}
                </p>
              </div>
              <div className="mt-4 space-y-4 text-xs leading-relaxed">
                <div>
                  <h3 className="font-bold uppercase tracking-wider text-slate-800">Summary</h3>
                  <p className="mt-1 text-slate-700">{summary}</p>
                </div>
                <div>
                  <h3 className="font-bold uppercase tracking-wider text-slate-800">Education</h3>
                  <p className="mt-1 text-slate-700">{education}</p>
                </div>
                <div>
                  <h3 className="font-bold uppercase tracking-wider text-slate-800">
                    Experience & Projects
                  </h3>
                  <p className="mt-1 text-slate-700">{experience}</p>
                </div>
                <div>
                  <h3 className="font-bold uppercase tracking-wider text-slate-800">Skills</h3>
                  <p className="mt-1 text-slate-700">{skills}</p>
                </div>
              </div>
            </div>

            <div className="no-print rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card">
              <h3 className="font-display text-base font-bold text-horizon-text">
                Generated Cover Letter Draft
              </h3>
              <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-horizon-muted p-4 font-sans text-xs leading-relaxed text-horizon-text">
                {coverLetter}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
