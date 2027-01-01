import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  Calculator,
  Compass,
  FileText,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../data/i18n';
import { COUNTRIES } from '../data/platformData';
import { CountryCode } from '../types';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme, language, setLanguage, country, setCountry, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = translations[language];

  const navItems = [
    { to: '/', label: t.nav.home, icon: Compass },
    { to: '/ai-study', label: t.nav.aiStudy, icon: Sparkles },
    { to: '/calculators', label: t.nav.calculators, icon: Calculator },
    { to: '/scholarships', label: t.nav.scholarships, icon: GraduationCap },
    { to: '/study-abroad', label: t.nav.studyAbroad, icon: Globe },
    { to: '/career', label: t.nav.career, icon: Briefcase },
    { to: '/cv-builder', label: t.nav.cvBuilder, icon: FileText },
    { to: '/books', label: t.nav.books, icon: BookOpen },
    { to: '/community', label: t.nav.community, icon: Users },
    { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
  ];

  return (
    <header className="no-print sticky top-0 z-50 border-b border-horizon-border bg-horizon-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-horizon-primary text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-base font-bold tracking-tight text-horizon-text">
              {t.brand}
            </span>
            <span className="hidden text-[11px] text-horizon-subtext sm:block">
              student.autojukti.com
            </span>
          </div>
        </Link>

        {/* Right Controls: Country, Language, Theme, Auth/Admin */}
        <div className="flex items-center gap-2">
          <select
            aria-label="Select Country"
            value={country}
            onChange={(e) => setCountry(e.target.value as CountryCode)}
            className="rounded-lg border border-horizon-border bg-horizon-muted px-2.5 py-1.5 text-xs font-medium text-horizon-text focus:outline-none focus:ring-2 focus:ring-horizon-primary"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
            className="rounded-lg border border-horizon-border bg-horizon-muted px-2.5 py-1.5 text-xs font-semibold text-horizon-text hover:border-horizon-primary"
            title="Switch Language"
          >
            {language === 'en' ? 'বাংলা' : 'EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-horizon-border bg-horizon-muted p-1.5 text-horizon-text hover:border-horizon-primary"
            aria-label="Toggle Light/Dark Mode"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden items-center gap-1 rounded-lg bg-horizon-indigo/10 px-2.5 py-1.5 text-xs font-semibold text-horizon-indigo sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.nav.admin}
            </Link>
          )}

          <Link
            to="/auth"
            className="hidden rounded-lg bg-horizon-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 sm:inline-block"
          >
            {user ? user.name.split(' ')[0] : t.common.signIn}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-horizon-border p-1.5 text-horizon-text lg:hidden"
            aria-label="Toggle Navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop 10-item Navigation Bar */}
      <nav className="hidden border-t border-horizon-border/70 bg-horizon-surface/80 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className="relative whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-horizon-primary/10"
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-1.5 transition-colors ${
                        isActive
                          ? 'font-semibold text-horizon-primary'
                          : 'text-horizon-subtext hover:text-horizon-text'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-horizon-border bg-horizon-surface px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                      isActive
                        ? 'bg-horizon-primary/10 text-horizon-primary'
                        : 'bg-horizon-muted/60 text-horizon-text'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2">
            <Link
              to="/auth"
              onClick={() => setMobileOpen(false)}
              className="flex-1 rounded-lg bg-horizon-primary px-3 py-2 text-center text-xs font-semibold text-white"
            >
              {user ? `Account (${user.role})` : t.common.signIn}
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-text"
            >
              {t.nav.admin}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
