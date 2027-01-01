import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const AuthPage: React.FC = () => {
  const {
    user,
    authLoading,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    passwordRecovery,
    setNewPassword,
    logout,
    updateProfile,
  } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [editName, setEditName] = useState('');
  const [editUniversity, setEditUniversity] = useState('');
  const [editMajor, setEditMajor] = useState('');
  const [newPassword, setNewPasswordState] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage('');
    const err =
      mode === 'login'
        ? await signIn(email, password)
        : await signUp(name, email, password);
    setBusy(false);
    if (err) setMessage(err);
    else if (mode === 'login') navigate('/dashboard');
  };

  const handleGoogle = async () => {
    setMessage('');
    const err = await signInWithGoogle();
    if (err) setMessage(err);
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setMessage('Type your email first, then click reset.');
      return;
    }
    setMessage((await resetPassword(email)) || '');
  };

  const inputCls =
    'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-xs text-horizon-text';

  return (
    <PageTransition>
      <SEO
        title="Account, Login & Plans"
        description="Sign in with email/password or Google using your Student Tools account, and see your Free or Premium plan."
        path="/auth"
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card sm:p-8">
            <h1 className="font-display text-2xl font-bold text-horizon-text">
              {user ? 'Your Account' : mode === 'login' ? 'Log In' : 'Create Account'}
            </h1>
            <p className="mt-1 text-xs text-horizon-subtext">
              Use the same account as student.autojukti.com — your saved
              scholarships, GPA records and assignments stay in your account.
            </p>

            {passwordRecovery ? (
              <form
                className="mt-6 space-y-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const err = await setNewPassword(newPassword);
                  if (err) setMessage(err);
                  else navigate('/dashboard');
                }}
              >
                <p className="text-xs text-horizon-subtext">
                  Set a new password — after this, email login will work with this password.
                </p>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPasswordState(e.target.value)}
                  placeholder="New password (at least 10 characters, letters + numbers)"
                  required
                  autoComplete="new-password"
                  className={inputCls}
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Set Password
                </button>
                {message && <p className="text-xs text-horizon-primary">{message}</p>}
              </form>
            ) : authLoading ? (
              <p className="mt-6 text-xs text-horizon-subtext">Checking login status…</p>
            ) : user ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl bg-horizon-muted p-4 text-xs">
                  <p className="font-semibold text-horizon-text">{user.name}</p>
                  <p className="text-horizon-subtext">{user.email}</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-semibold uppercase text-horizon-primary">
                    <ShieldCheck className="h-3.5 w-3.5" /> {user.role} •{' '}
                    {user.plan === 'premium' ? 'Premium (Paid)' : 'Free'} plan
                  </p>
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder={`Name (${user.name})`}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={editUniversity}
                    onChange={(e) => setEditUniversity(e.target.value)}
                    placeholder={`University / College${user.university ? ` (${user.university})` : ''}`}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={editMajor}
                    onChange={(e) => setEditMajor(e.target.value)}
                    placeholder={`Subject / Major${user.major ? ` (${user.major})` : ''}`}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      updateProfile({
                        ...(editName.trim() ? { name: editName.trim() } : {}),
                        ...(editUniversity.trim()
                          ? { university: editUniversity.trim() }
                          : {}),
                        ...(editMajor.trim() ? { major: editMajor.trim() } : {}),
                      });
                      setMessage('Profile saved.');
                    }}
                    className="rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Save Profile
                  </button>
                  {message && <p className="text-xs text-horizon-emerald">{message}</p>}
                </div>

                <form
                  className="space-y-3 rounded-xl border border-horizon-border p-4"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const err = await setNewPassword(newPassword);
                    setMessage(
                      err ||
                        'Password set. Now you can also log in with your email and this password.'
                    );
                    if (!err) setNewPasswordState('');
                  }}
                >
                  <p className="text-xs font-semibold text-horizon-text">
                    Set a password for email login
                  </p>
                  <p className="text-xs text-horizon-subtext">
                    If you signed up with Google, your account may not have a
                    password yet — that is why email login does not work. Set
                    one here.
                  </p>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPasswordState(e.target.value)}
                    placeholder="New password (at least 10 characters, letters + numbers)"
                    required
                    autoComplete="new-password"
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Set Password
                  </button>
                </form>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/dashboard"
                    className="rounded-xl bg-horizon-muted px-4 py-2 text-xs font-semibold text-horizon-text"
                  >
                    Dashboard
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="rounded-xl bg-horizon-muted px-4 py-2 text-xs font-semibold text-horizon-text"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="rounded-xl border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/10"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-3">
                {mode === 'signup' && (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                    autoComplete="name"
                    className={inputCls}
                  />
                )}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  autoComplete="email"
                  className={inputCls}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'signup'
                      ? 'Password (at least 10 characters, letters + numbers)'
                      : 'Password'
                  }
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className={inputCls}
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {busy
                    ? 'Please wait…'
                    : mode === 'login'
                      ? 'Log In with Email'
                      : 'Create Account'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleGoogle()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-horizon-border bg-horizon-muted px-4 py-2.5 text-xs font-semibold text-horizon-text hover:border-horizon-primary"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Continue with Google
                </button>
                {message && <p className="text-xs text-horizon-primary">{message}</p>}
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode(mode === 'login' ? 'signup' : 'login');
                      setMessage('');
                    }}
                    className="text-xs font-medium text-horizon-primary hover:underline"
                  >
                    {mode === 'login'
                      ? 'No account? Create one'
                      : 'Already have an account? Log in'}
                  </button>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => void handleReset()}
                      className="text-xs font-medium text-horizon-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-horizon-text">
              Free and Premium
            </h2>
            <p className="text-xs text-horizon-subtext">
              Your plan comes from the database — Premium is active only on Paid accounts.
              Payment is not live yet, so no money is taken here.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
                <h3 className="font-display text-lg font-bold text-horizon-text">Free</h3>
                <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> GPA / CGPA and cost calculators</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Scholarship and job portals</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> CV builder + PDF</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Community and book resources</li>
                </ul>
                <p className="mt-5 rounded-xl bg-horizon-muted px-3 py-2 text-center text-xs font-semibold text-horizon-text">
                  {user && user.plan === 'free' ? 'Your current plan' : 'Free for everyone'}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-horizon-primary bg-horizon-surface p-5 shadow-card">
                <h3 className="font-display text-lg font-bold text-horizon-primary">
                  Premium
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> AI Study Assistant</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> Paid features of the main site</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> Same account everywhere</li>
                </ul>
                <p className="mt-5 rounded-xl bg-horizon-primary/10 px-3 py-2 text-center text-xs font-semibold text-horizon-primary">
                  {user?.plan === 'premium'
                    ? 'Your Premium is active'
                    : 'Coming when payment goes live — do not send money now'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
