import React from 'react';
import { PageContainer } from '../components/ui';
import { SEO } from '../components/SEO';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="mt-8">
    <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
    <div className="mt-2 space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed">{children}</div>
  </section>
);

export const PrivacyPage: React.FC = () => (
  <PageContainer>
    <SEO title="Privacy Policy | Student Tools Global" description="How Student Tools Global collects, uses and protects your data, including cookies and Google AdSense advertising." path="/privacy" />
    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
    <p className="mt-2 text-slate-500">Last updated: 2 January 2027</p>
    <Section title="Who we are">
      <p>Student Tools Global (global.autojukti.com) is a free study-tools website for international students, operated by AutoJukti. You can contact us at autojukti@gmail.com.</p>
    </Section>
    <Section title="Information we collect">
      <p>If you create an account, we store your name, email address and the study data you save (such as CVs, goals and saved scholarships) so the tools work across your devices. If you only browse, we collect anonymous usage statistics such as pages visited and country, to understand which tools students use.</p>
    </Section>
    <Section title="Cookies and advertising">
      <p>We use cookies to keep you signed in and to remember your preferences. We also use Google AdSense to show ads. Google and its partners use cookies, including the DoubleClick cookie, to serve ads based on your visits to this and other websites. You can opt out of personalised advertising by visiting Google Ads Settings (adssettings.google.com), and you can control cookies in your browser settings.</p>
    </Section>
    <Section title="How we use your information">
      <p>We use your information only to provide the tools, keep your account secure, and improve the website. We never sell your personal information.</p>
    </Section>
    <Section title="Third-party services">
      <p>We use trusted providers for hosting, accounts and analytics. These providers process data only to run the service. External links (for example to scholarship and job portals) lead to websites with their own privacy policies.</p>
    </Section>
    <Section title="Your rights">
      <p>You may ask us at any time to see, correct or delete the personal data we hold about you by emailing autojukti@gmail.com. Deleting your account removes your saved study data.</p>
    </Section>
    <Section title="Children">
      <p>This website is intended for students aged 13 and above. We do not knowingly collect data from children under 13.</p>
    </Section>
    <Section title="Changes">
      <p>If we change this policy, we will update this page and the date above.</p>
    </Section>
  </PageContainer>
);

export const TermsPage: React.FC = () => (
  <PageContainer>
    <SEO title="Terms of Use | Student Tools Global" description="Terms for using Student Tools Global free study tools, CV builder, scholarships and IELTS preparation." path="/terms" />
    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Terms of Use</h1>
    <p className="mt-2 text-slate-500">Last updated: 2 January 2027</p>
    <Section title="The service">
      <p>Student Tools Global provides free study tools for international students: a CV builder, calculators, scholarship and job listings, IELTS preparation, study-abroad guides and free books. By using the site you agree to these terms.</p>
    </Section>
    <Section title="Accuracy">
      <p>Scholarship deadlines, job listings and guides are collected from official sources and checked regularly, but they can change. Always confirm details on the official provider website before applying. Calculator and AI results are study aids, not official documents.</p>
    </Section>
    <Section title="Your account">
      <p>You are responsible for keeping your account password safe and for activity under your account. Do not post unlawful, abusive or misleading content in the community.</p>
    </Section>
    <Section title="Content ownership">
      <p>Original content on this site belongs to AutoJukti. Free classic books are public-domain works; textbook links point to their official publishers. Do not copy our original content for commercial use without permission.</p>
    </Section>
    <Section title="No guarantee">
      <p>The tools are provided "as is" without warranties. We are not responsible for admission, visa, scholarship or job outcomes.</p>
    </Section>
    <Section title="Contact">
      <p>Questions about these terms: autojukti@gmail.com.</p>
    </Section>
  </PageContainer>
);
