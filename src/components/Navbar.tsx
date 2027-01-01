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
  const { theme, toggleTheme, language, setLanguage, country, setCountry, user, authLoading } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = translations[language];

  // Compact labels so all 10 routes fit comfortably on one line with zero overflow
  const navItems = [
    { to: '/', label: t.nav.home, icon: Compass },
    { to: '/ai-study', label: language === 'bn' ? 'এআই টুলস' : 'AI Study', icon: Sparkles },
    { to: '/calculators', label: t.nav.calculators, icon: Calculator },
    { to: '/scholarships', label: t.nav.scholarships, icon: GraduationCap },
    { to: '/study-abroad', label: language === 'bn' ? 'বিদেশে' : 'Abroad', icon: Globe },
    { to: '/career', label: language === 'bn' ? 'ক্যারিয়ার' : 'Career', icon: Briefcase },
    { to: '/cv-builder', label: language === 'bn' ? 'সিভি' : 'CV Builder', icon: FileText },
    { to: '/books', label: language === 'bn' ? 'বই' : 'Books', icon: BookOpen },
    { to: '/community', label: t.nav.community, icon: Users },
    { to: '/dashboard', label: language === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard', icon: LayoutDashboard },
  ];

  return (
    <header className="no-print sticky top-0 z-50 border-b border-horizon-border bg-horizon-surface/95 backdrop-blur-md">
      {/* Row 1: Brand & Global Controls */}
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-horizon-primary text-white shadow-sm">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-sm font-bold tracking-tight text-horizon-heading sm:text-base">
              {t.brand}
            </span>
            <span className="hidden text-[10px] text-horizon-subtext sm:block">
              student.autojukti.com
            </span>
          </div>
        </Link>

        {/* Compact Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <select
            aria-label="Select Country"
            value={country}
            onChange={(e) => setCountry(e.target.value as CountryCode)}
            className="h-8 rounded-lg border border-horizon-border bg-horizon-muted px-2 text-xs font-medium text-horizon-heading focus:outline-none focus:ring-2 focus:ring-horizon-primary/30"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
            className="h-8 rounded-lg border border-horizon-border bg-horizon-muted px-2.5 text-xs font-semibold text-horizon-heading transition-colors hover:border-horizon-primary"
            title="Switch Language"
          >
            {language === 'en' ? 'বাংলা' : 'EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-horizon-border bg-horizon-muted text-horizon-heading transition-colors hover:border-horizon-primary"
            aria-label="Toggle Light/Dark Mode"
          >
            {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden h-8 items-center gap-1 rounded-lg bg-[#173B70]/10 px-2.5 text-xs font-semibold text-[#173B70] dark:bg-blue-500/15 dark:text-blue-300 sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.nav.admin}
            </Link>
          )}

          <Link
            to="/auth"
            className="hidden h-8 items-center rounded-lg bg-horizon-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-700 sm:inline-flex"
          >
            {authLoading ? '…' : user ? user.name.split(' ')[0] : t.common.signIn}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-horizon-border text-horizon-heading lg:hidden"
            aria-label="Toggle Navigation"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Row 2: Clean Compact Desktop Navigation (Fits inside container without horizontal scroll) */}
      <nav
        aria-label="Main Navigation"
        className="hidden border-t border-horizon-border/70 bg-horizon-surface lg:block"
      >
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-0.5 px-4 sm:px-6 lg:px-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className="relative whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium xl:px-2.5 xl:text-xs"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-horizon-primary/10"
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-1 transition-colors ${
                        isActive
                          ? 'font-semibold text-horizon-primary'
                          : 'text-horizon-subtext hover:text-horizon-heading'
                      }`}
                    >
                      <Icon className="hidden h-3 w-3 xl:block" />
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
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-horizon-primary/10 font-semibold text-horizon-primary'
                        : 'bg-horizon-muted/60 text-horizon-heading'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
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
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-horizon-border px-3 py-2 text-xs font-semibold text-horizon-heading"
              >
                {t.nav.admin}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
