import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print mt-16 border-t border-horizon-border bg-horizon-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-horizon-primary text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-bold text-horizon-text">Student Tools</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-horizon-subtext">
            Global & Bangladesh student problem-solving platform at{' '}
            <span className="font-medium text-horizon-text">student.autojukti.com</span>. Built for
            clarity, verified resources, and academic growth.
          </p>
        </div>

        <div>
          <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-horizon-text">
            Bangladesh Hub
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
            <li><Link to="/calculators" className="hover:text-horizon-primary">SSC & HSC GPA Calculator</Link></li>
            <li><Link to="/calculators" className="hover:text-horizon-primary">Diploma & BSc CGPA</Link></li>
            <li><Link to="/career" className="hover:text-horizon-primary">BD Govt Job Circulars</Link></li>
            <li><Link to="/books" className="hover:text-horizon-primary">NCTB & Admission Prep</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-horizon-text">
            International Hub
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
            <li><Link to="/scholarships" className="hover:text-horizon-primary">Verified Scholarships</Link></li>
            <li><Link to="/study-abroad" className="hover:text-horizon-primary">IELTS & TOEFL Practice</Link></li>
            <li><Link to="/calculators" className="hover:text-horizon-primary">Study Abroad Cost Estimator</Link></li>
            <li><Link to="/cv-builder" className="hover:text-horizon-primary">ATS CV & Resume Builder</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-horizon-text">
            Platform & Trust
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
            <li><Link to="/dashboard" className="hover:text-horizon-primary">Personalized Dashboard</Link></li>
            <li><Link to="/community" className="hover:text-horizon-primary">Student Community</Link></li>
            <li><Link to="/auth" className="hover:text-horizon-primary">Free & Premium Plans</Link></li>
            <li><Link to="/admin" className="hover:text-horizon-primary">Admin & Analytics</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-horizon-border py-4 text-center text-xs text-horizon-subtext">
        © {new Date().getFullYear()} Student Tools (student.autojukti.com). All external links point to verified official portals.
      </div>
    </footer>
  );
};
