import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Send } from 'lucide-react';
import { LOGO_DATA_URI } from '../assets/logoData';
import { Badge, Button, Card } from './ui';

/**
 * About + Contact sections for the bottom of the homepage.
 * Deliberately NOT in the top nav tabs (Emon's order, 2027-01-01);
 * reachable by scrolling or from the footer links (/#about, /#contact).
 * Content mirrors AutoJukti's own About/Contact information:
 * real 5 co-founders, canonical 5 services, real contact channels.
 * No invented phone number, address, prices or statistics.
 */

const TEAM = [
  { name: 'Md Shahriar Hossain Emon', role: 'Co-founder & CEO', photo: 'https://blog.autojukti.com/team/emon.jpg' },
  { name: 'Md Azizul Haq', role: 'Co-founder & CTO', photo: 'https://blog.autojukti.com/team/azizul-haq.jpg' },
  { name: 'Piyas Roy', role: 'Co-founder & CMO', photo: 'https://blog.autojukti.com/team/piyas-roy.jpg' },
  { name: 'Md Mridul Ahamed', role: 'Co-founder & COO', photo: 'https://blog.autojukti.com/team/mridul-ahmed.jpg' },
  { name: 'Md Jahidul Islam', role: 'Co-founder & CFO', photo: 'https://blog.autojukti.com/team/jahidul-islam.jpg' },
];

const SERVICES = [
  'Lead Gen Automation',
  'Facebook Automation',
  'Messenger Automation',
  'Website Automation System',
  'Email Automation',
];

// Real brand logos for each app (Simple Icons CDN), brand-colour tiles.
const CHANNELS = [
  { label: 'Email', value: 'autojukti@gmail.com', href: 'mailto:autojukti@gmail.com', logo: 'https://cdn.simpleicons.org/gmail', bg: '#ffffff', ring: true },
  { label: 'Messenger', value: 'Autojukti Bd', href: 'https://m.me/61598056629935', logo: 'https://cdn.simpleicons.org/messenger/white', bg: 'linear-gradient(135deg,#00B2FF,#006AFF)' },
  { label: 'Facebook', value: 'Autojukti Bd', href: 'https://www.facebook.com/profile.php?id=61598056629935', logo: 'https://cdn.simpleicons.org/facebook/white', bg: '#1877F2' },
  { label: 'YouTube', value: '@AutoJukti', href: 'https://www.youtube.com/@AutoJukti', logo: 'https://cdn.simpleicons.org/youtube/white', bg: '#FF0000' },
  { label: 'LinkedIn', value: 'AutoJukti', href: 'https://www.linkedin.com/company/autojukti', logo: null, bg: '#0A66C2' },
  { label: 'Instagram', value: '@autojukti', href: 'https://www.instagram.com/autojukti', logo: 'https://cdn.simpleicons.org/instagram/white', bg: 'linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)' },
];

export const AboutContact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const sendMessage = () => {
    const subject = encodeURIComponent(`Student Tools Global — message from ${form.name || 'a student'}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name}${form.email ? ` (${form.email})` : ''}`);
    window.location.href = `mailto:autojukti@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <>
      {/* About */}
      <section id="about" className="mt-14 scroll-mt-24">
        <div className="flex items-center gap-3">
          <img src={LOGO_DATA_URI} alt="Student Tools Global logo" className="h-11 w-11 rounded-xl object-cover" />
          <div>
            <h2 className="font-display text-xl font-bold text-horizon-heading sm:text-2xl">
              About Student Tools Global
            </h2>
            <p className="text-xs text-horizon-subtext">Learn Better. Grow Faster. — by AutoJukti</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <Card className="p-5 sm:p-6">
            <h3 className="font-display text-base font-bold text-horizon-heading">What is this platform?</h3>
            <p className="mt-2 text-sm leading-relaxed text-horizon-body">
              Student Tools Global is a free workspace for international students everywhere. AI study
              help and IELTS preparation, GPA/CGPA calculators for the world's grading scales,
              international scholarships and job portals, study-abroad guides, a CV builder, free
              books you can read right here, career roadmaps and a student community — everything in
              one fast, friendly place.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-horizon-body">
              Every scholarship, job portal and book links to its official source. We never invent
              deadlines, prices or results, and we never charge for admission or scholarship help.
              If something is not verified, we say so.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['AI Study', 'IELTS Prep', 'Calculators', 'Scholarships', 'Study Abroad', 'CV Builder', 'Free Books', 'Community'].map(
                (x) => (
                  <Badge key={x} variant="navy">
                    {x}
                  </Badge>
                ),
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <img
                src="https://autojukti.com/brand/logo-white.png"
                alt="AutoJukti logo"
                loading="lazy"
                className="h-11 w-auto rounded-lg bg-[#0b1226] px-2.5 py-1.5"
              />
              <h3 className="font-display text-base font-bold text-horizon-heading">Who built it?</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-horizon-body">
              Student Tools Global is built by <strong>AutoJukti</strong> — Smart Automation for Smart
              Business! AutoJukti is an AI automation agency helping businesses grow with:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SERVICES.map((s) => (
                <Badge key={s} variant="accent">
                  {s}
                </Badge>
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-horizon-body">
              The same team builds free tools for students — because better tools mean better
              learning, for everyone, everywhere.
            </p>
            <a
              href="https://autojukti.com"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-horizon-primary hover:underline"
            >
              Visit AutoJukti →
            </a>
          </Card>
        </div>

        <h3 className="mt-8 font-display text-base font-bold text-horizon-heading">Meet the team</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {TEAM.map((m) => (
            <Card key={m.name} hoverable className="p-4 text-center">
              <img
                src={m.photo}
                alt={m.name}
                loading="lazy"
                className="mx-auto h-20 w-20 rounded-full object-cover ring-2 ring-horizon-primary/40"
              />
              <p className="mt-2.5 text-sm font-bold leading-tight text-horizon-heading">{m.name}</p>
              <p className="mt-1 text-xs text-horizon-subtext">{m.role}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mt-14 scroll-mt-24">
        <h2 className="font-display text-xl font-bold text-horizon-heading sm:text-2xl">Contact Us</h2>
        <p className="mt-1 max-w-2xl text-sm text-horizon-subtext">
          Questions, feedback, or a problem with the website? Message us — a real person from the
          AutoJukti team will reply. For prices, complaints or refunds, we always reply personally.
        </p>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CHANNELS.map((c) => (
              <a key={c.label} href={c.href} target="_blank" rel="noreferrer" className="block">
                <Card hoverable className="flex h-full items-center gap-3 p-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${'ring' in c && c.ring ? 'ring-1 ring-horizon-border' : ''}`}
                    style={{ background: c.bg }}
                  >
                    {c.logo ? (
                      <img src={c.logo} alt={`${c.label} logo`} loading="lazy" className="h-6 w-6" />
                    ) : (
                      <Linkedin className="h-6 w-6" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-horizon-heading">{c.label}</p>
                    <p className="truncate text-xs text-horizon-subtext">{c.value}</p>
                  </div>
                </Card>
              </a>
            ))}
            <Card className="p-4 sm:col-span-2">
              <p className="text-sm font-bold text-horizon-heading">Stay safe</p>
              <p className="mt-1 text-xs leading-relaxed text-horizon-subtext">
                Student Tools Global never asks for money for admission, scholarships or jobs. If
                anyone asks you to pay in our name, do not pay — report it to us by email or
                Messenger. You can also ask in the{' '}
                <Link to="/community" className="font-semibold text-horizon-primary hover:underline">
                  student community
                </Link>
                .
              </p>
            </Card>
          </div>

          <Card className="p-5 sm:p-6">
            <h3 className="font-display text-base font-bold text-horizon-heading">Send a message</h3>
            <div className="mt-4 space-y-3">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="w-full rounded-xl border border-horizon-border bg-horizon-surface px-3.5 py-2.5 text-sm text-horizon-text outline-none focus:border-horizon-primary"
              />
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Your email (so we can reply)"
                type="email"
                className="w-full rounded-xl border border-horizon-border bg-horizon-surface px-3.5 py-2.5 text-sm text-horizon-text outline-none focus:border-horizon-primary"
              />
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your message…"
                rows={5}
                className="w-full resize-none rounded-xl border border-horizon-border bg-horizon-surface px-3.5 py-2.5 text-sm text-horizon-text outline-none focus:border-horizon-primary"
              />
              <Button onClick={sendMessage} disabled={form.message.trim().length < 3} className="w-full">
                <Send className="mr-2 h-4 w-4" /> Send via Email
              </Button>
              <p className="text-center text-[11px] text-horizon-subtext">
                This opens your email app with the message ready to send to autojukti@gmail.com.
              </p>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
};
