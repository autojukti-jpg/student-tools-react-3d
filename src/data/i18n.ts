import { Language } from '../types';

export const translations: Record<
  Language,
  {
    brand: string;
    tagline: string;
    nav: {
      home: string;
      aiStudy: string;
      calculators: string;
      scholarships: string;
      studyAbroad: string;
      career: string;
      cvBuilder: string;
      books: string;
      community: string;
      dashboard: string;
      admin: string;
    };
    hero: {
      badge: string;
      title: string;
      subtitle: string;
      ctaPrimary: string;
      ctaSecondary: string;
      bdPathTitle: string;
      bdPathDesc: string;
      globalPathTitle: string;
      globalPathDesc: string;
    };
    common: {
      lightMode: string;
      darkMode: string;
      signIn: string;
      signOut: string;
      freePlan: string;
      premiumPlan: string;
      officialLink: string;
      save: string;
      saved: string;
      estimatedNote: string;
    };
  }
> = {
  en: {
    brand: 'Student Tools',
    tagline: 'Global & Bangladesh Student Problem-Solving Platform',
    nav: {
      home: 'Home',
      aiStudy: 'AI Study Tools',
      calculators: 'Calculators',
      scholarships: 'Scholarships',
      studyAbroad: 'Study Abroad',
      career: 'Career & Jobs',
      cvBuilder: 'CV & Resume',
      books: 'Books & Courses',
      community: 'Community',
      dashboard: 'My Dashboard',
      admin: 'Admin',
    },
    hero: {
      badge: 'student.autojukti.com • Bangladesh & Global EdTech',
      title: 'One Workspace for Every Student Problem.',
      subtitle:
        'From Bangladesh SSC/HSC GPA and BCS/Admission prep to global scholarships, configurable CGPA scales, IELTS practice, AI study tools, and ATS resumes.',
      ctaPrimary: 'Open My Dashboard',
      ctaSecondary: 'Explore Calculators',
      bdPathTitle: 'Bangladesh Student Hub',
      bdPathDesc: 'SSC/HSC/Diploma/BSc GPA, BD Govt Jobs, Admission Practice, NCTB & Academic Books, BD Scholarships.',
      globalPathTitle: 'International Student Hub',
      globalPathDesc: 'US/UK/ECTS GPA, Study Abroad Cost Estimator, Verified Scholarships, IELTS/TOEFL, Housing & Jobs.',
    },
    common: {
      lightMode: 'Light',
      darkMode: 'Dark',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      freePlan: 'Free Plan',
      premiumPlan: 'Premium Plan',
      officialLink: 'Official Link',
      save: 'Save',
      saved: 'Saved',
      estimatedNote: 'Estimated reference — verify with official university fee schedules.',
    },
  },
};
