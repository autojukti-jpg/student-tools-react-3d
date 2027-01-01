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
      setMessage('আগে ইমেইলটা লেখো, তারপর reset-এ ক্লিক করো।');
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
              {user ? 'তোমার অ্যাকাউন্ট' : mode === 'login' ? 'লগইন করো' : 'অ্যাকাউন্ট খোলো'}
            </h1>
            <p className="mt-1 text-xs text-horizon-subtext">
              student.autojukti.com-এর একই অ্যাকাউন্ট দিয়ে লগইন হবে — saved
              scholarship, GPA, assignment সব অ্যাকাউন্টে সেভ থাকবে।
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
                  নতুন পাসওয়ার্ড বসাও — এরপর এই পাসওয়ার্ড দিয়েই ইমেইল লগইন হবে।
                </p>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPasswordState(e.target.value)}
                  placeholder="নতুন পাসওয়ার্ড (অন্তত ১০ অক্ষর, অক্ষর + সংখ্যা)"
                  required
                  autoComplete="new-password"
                  className={inputCls}
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-horizon-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  পাসওয়ার্ড বসাও
                </button>
                {message && <p className="text-xs text-horizon-primary">{message}</p>}
              </form>
            ) : authLoading ? (
              <p className="mt-6 text-xs text-horizon-subtext">লগইন অবস্থা দেখা হচ্ছে…</p>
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
                    placeholder={`নাম (${user.name})`}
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
                      setMessage('প্রোফাইল সেভ হয়েছে।');
                    }}
                    className="rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    প্রোফাইল সেভ করো
                  </button>
                  {message && <p className="text-xs text-horizon-emerald">{message}</p>}
                </div>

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
                    লগআউট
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
                    placeholder="তোমার নাম"
                    required
                    autoComplete="name"
                    className={inputCls}
                  />
                )}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ইমেইল"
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
                      ? 'পাসওয়ার্ড (অন্তত ১০ অক্ষর, অক্ষর + সংখ্যা)'
                      : 'পাসওয়ার্ড'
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
                    ? 'একটু অপেক্ষা করো…'
                    : mode === 'login'
                      ? 'ইমেইল দিয়ে লগইন'
                      : 'অ্যাকাউন্ট খোলো'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleGoogle()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-horizon-border bg-horizon-muted px-4 py-2.5 text-xs font-semibold text-horizon-text hover:border-horizon-primary"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Google দিয়ে লগইন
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
                      ? 'অ্যাকাউন্ট নেই? অ্যাকাউন্ট খোলো'
                      : 'অ্যাকাউন্ট আছে? লগইন করো'}
                  </button>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => void handleReset()}
                      className="text-xs font-medium text-horizon-primary hover:underline"
                    >
                      পাসওয়ার্ড ভুলে গেছো?
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-horizon-text">
              Free ও Premium
            </h2>
            <p className="text-xs text-horizon-subtext">
              Plan ডাটাবেস থেকে আসে — Premium শুধু Paid অ্যাকাউন্টে চালু হয়।
              Payment এখনো live না, তাই এখান থেকে টাকা নেওয়া হয় না।
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card">
                <h3 className="font-display text-lg font-bold text-horizon-text">Free</h3>
                <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> GPA / CGPA ও cost calculator</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Scholarship ও job portal</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> CV builder + PDF</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-emerald" /> Community ও বইয়ের resource</li>
                </ul>
                <p className="mt-5 rounded-xl bg-horizon-muted px-3 py-2 text-center text-xs font-semibold text-horizon-text">
                  {user && user.plan === 'free' ? 'তোমার বর্তমান plan' : 'সবার জন্য ফ্রি'}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-horizon-primary bg-horizon-surface p-5 shadow-card">
                <h3 className="font-display text-lg font-bold text-horizon-primary">
                  Premium
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-horizon-subtext">
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> AI Study Assistant</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> মূল সাইটের Paid সুবিধা</li>
                  <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-horizon-primary" /> একই অ্যাকাউন্টে সব জায়গায়</li>
                </ul>
                <p className="mt-5 rounded-xl bg-horizon-primary/10 px-3 py-2 text-center text-xs font-semibold text-horizon-primary">
                  {user?.plan === 'premium'
                    ? 'তোমার Premium চালু আছে'
                    : 'Payment চালু হলে এখানে আসবে — এখন টাকা পাঠিও না'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
