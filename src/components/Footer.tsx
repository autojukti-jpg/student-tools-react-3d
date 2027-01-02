import { LOGO_DATA_URI } from '../assets/logoData';
import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print mt-16 border-t border-horizon-border bg-horizon-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <img src={LOGO_DATA_URI} alt="Student Tools Global logo" className="h-9 w-9 rounded-lg object-cover" />
            <span className="font-display text-base font-bold text-horizon-text">Student Tools Global</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-horizon-subtext">
            Global student problem-solving platform at{' '}
            <span className="font-medium text-horizon-text">Student Tools Global</span> by AutoJukti. Built for
            clarity, verified resources, and academic growth.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="https://www.facebook.com/profile.php?id=61598056629935" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white" style={{ background: '#1877F2' }}>
              <img src="https://cdn.simpleicons.org/facebook/white" alt="" className="h-4 w-4" /> Facebook
            </a>
            <a href="https://m.me/61598056629935" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg,#00B2FF,#006AFF)' }}>
              <img src="https://cdn.simpleicons.org/messenger/white" alt="" className="h-4 w-4" /> Messenger
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-horizon-text">
            Student Hub
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
            <li><Link to="/calculators" className="hover:text-horizon-primary">GPA & CGPA Calculator</Link></li>
            <li><Link to="/calculators" className="hover:text-horizon-primary">Study Abroad Cost</Link></li>
            <li><Link to="/career" className="hover:text-horizon-primary">Jobs & Internships</Link></li>
            <li><Link to="/books" className="hover:text-horizon-primary">Textbooks & Research</Link></li>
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
            <li><a href="/#about" className="hover:text-horizon-primary">About Us</a></li>
            <li><a href="/#contact" className="hover:text-horizon-primary">Contact Us</a></li>
            <li><Link to="/privacy" className="hover:text-horizon-primary">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-horizon-primary">Terms of Use</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-horizon-border py-4 text-center text-xs text-horizon-subtext">
        © {new Date().getFullYear()} Student Tools Global by AutoJukti. All external links point to verified official portals.
      </div>
    </footer>
  );
};
