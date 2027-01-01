import React, { useState } from 'react';
import { Check, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const AuthPage: React.FC = () => {
  const { user, login, logout, setPlan } = useApp();
  const [email, setEmail] = useState('student@autojukti.com');
  const [name, setName] = useState('Student Member');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;
    login(email.trim(), name.trim(), role);
  };

  return (
    <PageTransition>
      <SEO
        title="Account, Auth & Plans"
        description="Sign in with email/password or Google, manage your student role, and compare Free vs Premium membership plans."
        path="/auth"
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Authentication Card */}
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card sm:p-8">
            <h1 className="font-display text-2xl font-bold text-horizon-text">
              {user ? 'Account & Role Session' : 'Sign In to Student Tools'}
            </h1>
            <p className="mt-1 text-xs text-horizon-subtext">
              Role-based access (Student, Moderator, Admin) ready for Firebase / Supabase Auth.
            </p>

            {user ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl bg-horizon-muted p-4 text-xs">
                  <p className="font-semibold text-horizon-text">{user.name}</p>
                  <p className="text-horizon-subtext">{user.email}</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-semibold uppercase text-horizon-primary">
                    <ShieldCheck className="h-3.5 w-3.5" /> Role: {user.role}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(['student', 'moderator', 'admin'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => login(user.email, user.name, r)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                        user.role === r
                          ? 'bg-horizon-primary text-white'
                          : 'bg-horizon-muted text-horizon-text'
                      }`}
                    >
                      Switch to {r}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={logout}
                  className="rounded-xl border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                >
                  Secure Logout
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-xs text-horizon-text"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-xs text-horizon-text"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-xs text-horizon-text"
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-xs text-horizon-text"
                >
                  <option value="student">Role: Student</option>
                  <option value="moderator">Role: Moderator</option>
                  <option value="admin">Role: Admin</option>
                </select>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Lock className="h-3.5 w-3.5" /> Sign In with Email
                </button>
                <button
                  type="button"
                  onClick={() => login('google-user@autojukti.com', 'Google Student', 'student')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-horizon-border bg-horizon-muted px-4 py-2.5 text-xs font-semibold text-horizon-text hover:border-horizon-primary"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Continue with Google Sign-In
                </button>
                <button
                  type="button"
                  onClick={() => setResetSent(true)}
                  className="text-xs font-medium text-horizon-primary hover:underline"
                >
                  Forgot password? Send reset link
                </button>
                {resetSent && (
                  <p className="text-xs text-horizon-emerald">
                    Password reset flow ready for your connected Auth provider.
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Subscription-Ready Architecture (No fake payments) */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-horizon-text">
              Membership Architecture
            </h2>
            <p className="text-xs text-horizon-subtext">
              Subscription-ready Free & Premium tiers (billing gateway intentionally inactive until live Stripe/SSLCommerz setup).
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
                <h3 className="font-display text-lg font-bold text-horizon-text">Free Plan</h3>
                <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Basic GPA & Cost Calculators</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Limited AI Study Assistance</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Basic CV Templates</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Public Learning Resources</li>
                </ul>
                <button
                  type="button"
                  onClick={() => setPlan('free')}
                  className={`mt-5 w-full rounded-xl px-3 py-2 text-xs font-semibold ${
                    user?.plan === 'free'
                      ? 'bg-horizon-emerald text-white'
                      : 'bg-horizon-muted text-horizon-text'
                  }`}
                >
                  {user?.plan === 'free' ? 'Current Plan' : 'Select Free'}
                </button>
              </div>

              <div className="rounded-2xl border-2 border-horizon-primary bg-horizon-surface p-5 shadow-card">
                <h3 className="font-display text-lg font-bold text-horizon-primary">
                  Premium Plan
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> Advanced AI Study Tools</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> Extended PDF Processing</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> Advanced ATS CV Templates</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> Personalized Study Planning & Analytics</li>
                </ul>
                <button
                  type="button"
                  onClick={() => setPlan('premium')}
                  className={`mt-5 w-full rounded-xl px-3 py-2 text-xs font-semibold ${
                    user?.plan === 'premium'
                      ? 'bg-horizon-primary text-white'
                      : 'bg-horizon-primary/10 text-horizon-primary'
                  }`}
                >
                  {user?.plan === 'premium' ? 'Active Tier (Preview)' : 'Preview Premium Tier'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
