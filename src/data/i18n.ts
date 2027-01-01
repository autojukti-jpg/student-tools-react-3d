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
  bn: {
    brand: 'স্টুডেন্ট টুলস',
    tagline: 'বাংলাদেশ ও আন্তর্জাতিক শিক্ষার্থীদের সম্পূর্ণ সমাধান প্ল্যাটফর্ম',
    nav: {
      home: 'হোম',
      aiStudy: 'এআই স্টাডি টুলস',
      calculators: 'ক্যালকুলেটর',
      scholarships: 'স্কলারশিপ',
      studyAbroad: 'বিদেশে উচ্চশিক্ষা',
      career: 'ক্যারিয়ার ও চাকরি',
      cvBuilder: 'সিভি ও রিজিউমি',
      books: 'বই ও কোর্স',
      community: 'কমিউনিটি',
      dashboard: 'আমার ড্যাশবোর্ড',
      admin: 'অ্যাডমিন',
    },
    hero: {
      badge: 'student.autojukti.com • বাংলাদেশ ও গ্লোবাল এডটেক',
      title: 'শিক্ষার্থীদের প্রতিটি সমস্যার একটি আধুনিক সমাধান।',
      subtitle:
        'বাংলাদেশের SSC/HSC জিপিএ, সরকারি চাকরি ও ভর্তি প্রস্তুতি থেকে শুরু করে আন্তর্জাতিক স্কলারশিপ, IELTS, AI স্টাডি অ্যাসিস্ট্যান্ট ও প্রফেশনাল সিভি বিল্ডার—সব এক জায়গায়।',
      ctaPrimary: 'ড্যাশবোর্ড খুলুন',
      ctaSecondary: 'ক্যালকুলেটর দেখুন',
      bdPathTitle: 'বাংলাদেশ শিক্ষার্থী সেকশন',
      bdPathDesc: 'SSC/HSC/ডিপ্লোমা/BSc জিপিএ, সরকারি চাকরি, ভর্তি প্রস্তুতি, বই ও বাংলাদেশি স্কলারশিপ।',
      globalPathTitle: 'আন্তর্জাতিক শিক্ষার্থী সেকশন',
      globalPathDesc: 'US/UK/ECTS জিপিএ, বিদেশে পড়াশোনার খরচ, অফিসিয়াল স্কলারশিপ, IELTS/TOEFL ও ক্যারিয়ার।',
    },
    common: {
      lightMode: 'লাইট',
      darkMode: 'ডার্ক',
      signIn: 'সাইন ইন',
      signOut: 'সাইন আউট',
      freePlan: 'ফ্রি প্ল্যান',
      premiumPlan: 'প্রিমিয়াম প্ল্যান',
      officialLink: 'অফিসিয়াল লিংক',
      save: 'সেভ করুন',
      saved: 'সেভ করা হয়েছে',
      estimatedNote: 'আনুমানিক হিসাব — চূড়ান্ত খরচের জন্য বিশ্ববিদ্যালয়ের অফিসিয়াল ফি যাচাই করুন।',
    },
  },
};
