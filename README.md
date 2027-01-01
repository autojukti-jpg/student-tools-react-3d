# Student Tools (`student.autojukti.com`)

Global & Bangladesh Student Problem-Solving Platform built with **React, TypeScript, Tailwind CSS, Framer Motion, Three.js (`@react-three/fiber`)**, and the **Academic Horizon** design system.

## Key Modules
- **3D Academic Globe Hero** (lazy-loaded React Three Fiber + `prefers-reduced-motion` fallback)
- **Calculators:** Global configurable GPA/CGPA (US 4.0, UK Honours, ECTS, Custom), Bangladesh SSC/HSC/Diploma/BSc GPA, Study Abroad Cost Estimator, and Daily Life Tools (Budget, Currency, Time Zone, Unit Converter, Student Discounts)
- **Verified Scholarships & Career Portals:** Official links only, eligibility checker, deadline reminders, application tracker, and Bangladesh Govt Job circulars
- **AI Study Assistant:** Tutor, PDF/Document summarizer, Notes, Flashcards, Quiz, Study Plan (backend AI proxy ready via `VITE_AI_PROXY_URL`, zero exposed frontend keys)
- **IELTS/TOEFL & Housing:** 4-module practice + verified housing directories + rental safety checklist
- **ATS CV & Resume Builder:** International & Bangladesh templates, cover letter draft, PDF print export
- **Dashboards & Auth:** Personalized Student Dashboard, Role-based Auth (`student`, `moderator`, `admin`), Admin Management & Real-State Analytics, Free/Premium subscription architecture

## Local Development
```bash
npm install
npm run dev
```
