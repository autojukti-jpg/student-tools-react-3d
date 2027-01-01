import { LOGO_DATA_URI } from '../assets/logoData';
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
  X, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../data/i18n';
import { COUNTRIES } from '../data/platformData';
import { CountryCode } from '../types';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme, language, country, setCountry, user, authLoading } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = translations[language];

  // Compact labels so all 10 routes fit comfortably on one line with zero overflow
  const navItems = [
    { to: '/', label: t.nav.home, icon: Compass },
    { to: '/ai-study', label: 'AI Study', icon: Sparkles },
    { to: '/ielts-prep', label: 'IELTS', icon: Headphones },
    { to: '/calculators', label: t.nav.calculators, icon: Calculator },
    { to: '/scholarships', label: t.nav.scholarships, icon: GraduationCap },
    { to: '/study-abroad', label: 'Abroad', icon: Globe },
    { to: '/career', label: 'Career', icon: Briefcase },
    { to: '/cv-builder', label: 'CV Builder', icon: FileText },
    { to: '/books', label: 'Books', icon: BookOpen },
    { to: '/community', label: t.nav.community, icon: Users },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];

  return (
    <header className="no-print sticky top-0 z-50 border-b border-horizon-border bg-horizon-surface/95 backdrop-blur-md">
      {/* Row 1: Brand & Global Controls */}
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <img src={LOGO_DATA_URI} alt="Student Tools Global logo" className="ai-float h-8 w-8 shrink-0 rounded-lg object-cover shadow-sm sm:h-9 sm:w-9" />
          <div className="leading-tight">
            <span className="block whitespace-nowrap font-display text-[13px] font-bold tracking-tight text-horizon-heading min-[400px]:text-sm sm:text-base">
              {t.brand}
            </span>
            <span className="hidden text-[10px] text-horizon-subtext sm:block">
              Learn Better. Grow Faster.
            </span>
          </div>
        </Link>

        {/* Compact Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <select
            aria-label="Select Country"
            value={country}
            onChange={(e) => setCountry(e.target.value as CountryCode)}
            className="h-9 max-w-[96px] rounded-lg border border-horizon-border bg-horizon-muted px-1.5 text-xs font-medium text-horizon-heading focus:outline-none focus:ring-2 focus:ring-horizon-primary/30 sm:h-8 sm:max-w-none sm:px-2"
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>


          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-horizon-border bg-horizon-muted text-horizon-heading transition-colors hover:border-horizon-primary sm:h-8 sm:w-8"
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
            className="ai-gradient-bg flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-md lg:hidden"
            aria-label="Toggle Navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
                        className="ai-gradient-bg absolute inset-0 rounded-md shadow-md shadow-violet-500/30"
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-1 transition-all duration-200 hover:scale-[1.04] ${
                        isActive
                          ? 'font-semibold text-white'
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
                        ? 'ai-gradient-bg font-semibold text-white shadow-md shadow-violet-500/30'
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
