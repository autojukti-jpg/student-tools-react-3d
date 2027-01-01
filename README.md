# Student Tools — React 3D (`student.autojukti.com`)

Global & Bangladesh Student Problem-Solving Platform built with **React,
TypeScript, Tailwind CSS, Framer Motion, Three.js (`@react-three/fiber`)**,
and the **Academic Horizon** design system.

## Login & database (live)

This app uses the **same Student Tools account and database** as
student.autojukti.com and code.autojukti.com — one login works everywhere:

- **Login:** email/password, Google, signup with email confirmation, and
  password reset (`src/pages/AuthPage.tsx`, client in `src/lib/supabase.ts`)
- **Profile / plan / role:** read from the `profiles` table. Premium comes
  from a Paid account, Admin from the admin account — the browser cannot
  switch role or plan.
- **Personal data:** saved scholarships/jobs, GPA history, assignments,
  learning goals and favourite tools sync to the account and follow the
  student across devices.
- **Community:** posts, reports and deletes use the shared
  `community_questions` / `community_reports` tables (visible on the main
  site too). No seed/demo posts.
- **CV Builder:** save-to-account writes to `cv_submissions`.
- **Admin:** real database counts; announcements save to `site_meta`,
  added scholarships save to `content_items`.
- **AI Study Assistant:** Premium (Paid) accounts only, answered by the
  same backend as the main site. Free accounts see an honest lock message;
  payment is not live yet.

The publishable key in `src/lib/supabase.ts` is safe in frontend code —
row-level security in the database protects the data. Never add a
service-role/secret key here. Optional env overrides are in `.env.example`.

> Note: Google sign-in and email-confirmation links return to this app's
> URL, so that URL must stay in the Supabase Auth redirect allowlist.

## Key Modules

- **3D Academic Globe Hero** (lazy-loaded React Three Fiber + `prefers-reduced-motion` fallback)
- **Calculators:** GPA/CGPA (US 4.0, UK Honours, ECTS, Custom), Bangladesh SSC/HSC/Diploma/BSc GPA, Study Abroad Cost Estimator, Daily Life Tools
- **Scholarships & Career Portals:** official portal links only, eligibility checker, application tracker
- **AI Study Assistant:** Tutor, summarizer, Notes, Flashcards, Quiz, Study Plan (Premium)
- **IELTS/TOEFL & Housing:** practice + official housing directories + rental safety checklist
- **ATS CV & Resume Builder:** templates, cover letter draft, PDF print export, save to account
- **Dashboard & Admin:** personal dashboard synced to the account; admin page with real database counts

## Local Development

```bash
npm install
npm run dev
npm run build
```

Pushing to `main` deploys a preview to GitHub Pages via
`.github/workflows/deploy.yml`. This repo does **not** replace the live
student.autojukti.com site by itself.
