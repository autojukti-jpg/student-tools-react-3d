import {
  Announcement,
  BookResource,
  CommunityPost,
  CountryCode,
  HousingDirectory,
  JobOpportunity,
  Scholarship,
} from '../types';

export const COUNTRIES: { code: CountryCode; name: string; currency: string; rateFromUSD: number }[] = [
  { code: 'US', name: 'United States', currency: 'USD', rateFromUSD: 1 },
  { code: 'UK', name: 'United Kingdom', currency: 'GBP', rateFromUSD: 0.79 },
  { code: 'CA', name: 'Canada', currency: 'CAD', rateFromUSD: 1.39 },
  { code: 'DE', name: 'Germany', currency: 'EUR', rateFromUSD: 0.92 },
  { code: 'AU', name: 'Australia', currency: 'AUD', rateFromUSD: 1.53 },
  { code: 'JP', name: 'Japan', currency: 'JPY', rateFromUSD: 152 },
  { code: 'GLOBAL', name: 'Global / Multi-Country', currency: 'USD', rateFromUSD: 1 },
];

// Only real, verified official scholarship portals — never invented URLs.
export const VERIFIED_SCHOLARSHIPS: Scholarship[] = [
  {
    id: 'sch-chevening',
    title: 'Chevening UK Government Scholarships',
    provider: 'UK Foreign, Commonwealth & Development Office',
    country: 'UK',
    degreeLevel: 'Masters',
    fundingType: 'Fully Funded',
    subjects: ['Public Policy', 'Engineering', 'Law', 'Business', 'Climate', 'All Subjects'],
    deadline: 'November (Annual Cycle)',
    eligibilitySummary: 'Undergraduate degree, 2+ years work experience, return to home country for 2 years.',
    minGpa: 3.0,
    officialUrl: 'https://www.chevening.org/scholarships/',
  },
  {
    id: 'sch-daad',
    title: 'DAAD Development-Related Postgraduate Courses (EPOS)',
    provider: 'German Academic Exchange Service (DAAD)',
    country: 'DE',
    degreeLevel: 'Masters',
    fundingType: 'Fully Funded',
    subjects: ['Engineering', 'Computer Science', 'Development Studies', 'Economics', 'Public Health'],
    deadline: 'August – October (Program dependent)',
    eligibilitySummary: 'Bachelor degree (typically <= 6 years old) + at least 2 years of relevant professional experience.',
    minGpa: 3.0,
    officialUrl: 'https://www.daad.de/en/studying-in-germany/scholarships/',
  },
  {
    id: 'sch-fulbright',
    title: 'Fulbright Foreign Student Program',
    provider: 'U.S. Department of State',
    country: 'US',
    degreeLevel: 'Masters',
    fundingType: 'Fully Funded',
    subjects: ['STEM', 'Social Sciences', 'Humanities', 'Business', 'Education'],
    deadline: 'May – October (Country dependent)',
    eligibilitySummary: 'Strong academic record, leadership potential, and English proficiency (TOEFL/IELTS).',
    minGpa: 3.2,
    officialUrl: 'https://foreign.fulbrightonline.org/',
  },
  {
    id: 'sch-mext',
    title: 'MEXT Japanese Government Scholarship',
    provider: 'Ministry of Education, Culture, Sports, Science and Technology (Japan)',
    country: 'JP',
    degreeLevel: 'Undergraduate',
    fundingType: 'Fully Funded',
    subjects: ['Engineering', 'Natural Sciences', 'Social Sciences', 'Japanese Studies'],
    deadline: 'May – June (Embassy Track)',
    eligibilitySummary: 'High academic standing; nominated through the Embassy of Japan in the applicant country.',
    minGpa: 3.3,
    officialUrl: 'https://www.studyinjapan.go.jp/en/planning/scholarship/',
  },
  {
    id: 'sch-erasmus',
    title: 'Erasmus Mundus Joint Masters Scholarships',
    provider: 'European Union (EACEA)',
    country: 'DE',
    degreeLevel: 'Masters',
    fundingType: 'Fully Funded',
    subjects: ['Data Science', 'AI', 'Environmental Science', 'European Studies', 'Biotech'],
    deadline: 'December – February (Program dependent)',
    eligibilitySummary: 'Bachelor degree completed prior to program start; open worldwide.',
    minGpa: 3.0,
    officialUrl: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en',
  },
  {
    id: 'sch-commonwealth', title: 'Commonwealth Scholarships', provider: 'UK Government (FCDO)',
    country: 'UK', degreeLevel: 'Masters', fundingType: 'Fully Funded',
    subjects: ['All Subjects', 'Development', 'Health', 'Education'], deadline: 'October – December (Annual Cycle)',
    eligibilitySummary: 'Citizens of eligible Commonwealth countries; apply through your nominating agency.',
    minGpa: 3.0, officialUrl: 'https://cscuk.fcdo.gov.uk/',
  },
  {
    id: 'sch-australia-awards', title: 'Australia Awards Scholarships', provider: 'Australian Government (DFAT)',
    country: 'AU', degreeLevel: 'Masters', fundingType: 'Fully Funded',
    subjects: ['All Subjects', 'Public Policy', 'Agriculture', 'Health'], deadline: 'February – April (Country dependent)',
    eligibilitySummary: 'Citizens of eligible partner countries in the Indo-Pacific region.',
    minGpa: 3.0, officialUrl: 'https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships',
  },
  {
    id: 'sch-eiffel', title: 'Eiffel Excellence Scholarship', provider: 'French Ministry for Europe and Foreign Affairs',
    country: 'GLOBAL', degreeLevel: 'Masters', fundingType: 'Fully Funded',
    subjects: ['Engineering', 'Law', 'Economics', 'Political Science'], deadline: 'October – January (Via French institution)',
    eligibilitySummary: 'International students nominated by a French higher education institution.',
    minGpa: 3.2, officialUrl: 'https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence',
  },
  {
    id: 'sch-vanier', title: 'Vanier Canada Graduate Scholarships', provider: 'Government of Canada',
    country: 'CA', degreeLevel: 'PhD', fundingType: 'Fully Funded',
    subjects: ['Health', 'Natural Sciences', 'Engineering', 'Social Sciences'], deadline: 'October – November (Via Canadian university)',
    eligibilitySummary: 'Doctoral students nominated by a Canadian university; CAD 50,000 per year for 3 years.',
    minGpa: 3.5, officialUrl: 'https://vanier.gc.ca/en/home-accueil.html',
  },
  {
    id: 'sch-turkiye', title: 'Türkiye Scholarships', provider: 'Government of Türkiye',
    country: 'GLOBAL', degreeLevel: 'Undergraduate', fundingType: 'Fully Funded',
    subjects: ['All Subjects'], deadline: 'January – February (Annual Cycle)',
    eligibilitySummary: 'International students for undergraduate, masters and PhD study in Türkiye.',
    minGpa: 2.8, officialUrl: 'https://www.turkiyeburslari.gov.tr/',
  },
  {
    id: 'sch-gks', title: 'Global Korea Scholarship (GKS)', provider: 'Government of South Korea (NIIED)',
    country: 'GLOBAL', degreeLevel: 'Masters', fundingType: 'Fully Funded',
    subjects: ['All Subjects', 'Engineering', 'Korean Studies'], deadline: 'February – April (Track dependent)',
    eligibilitySummary: 'International students for degree study in South Korea, embassy or university track.',
    minGpa: 3.2, officialUrl: 'https://www.studyinkorea.go.kr/',
  },
  {
    id: 'sch-hungaricum', title: 'Stipendium Hungaricum', provider: 'Government of Hungary',
    country: 'GLOBAL', degreeLevel: 'Undergraduate', fundingType: 'Fully Funded',
    subjects: ['All Subjects', 'Engineering', 'Medicine', 'Agriculture'], deadline: 'November – January (Annual Cycle)',
    eligibilitySummary: 'Students from eligible partner countries; tuition-free study in Hungary.',
    minGpa: 3.0, officialUrl: 'https://stipendiumhungaricum.hu/',
  },
  {
    id: 'sch-csc', title: 'Chinese Government Scholarship (CSC)', provider: 'China Scholarship Council',
    country: 'GLOBAL', degreeLevel: 'Masters', fundingType: 'Fully Funded',
    subjects: ['All Subjects', 'Engineering', 'Medicine', 'Chinese Language'], deadline: 'December – April (Program dependent)',
    eligibilitySummary: 'International students for degree study at Chinese universities.',
    minGpa: 3.0, officialUrl: 'https://www.campuschina.org/',
  },
];

// Official portals & verified job boards — never invented listings.
export const CAREER_OPPORTUNITIES: JobOpportunity[] = [
  {
    id: 'job-global-un',
    title: 'United Nations Young Professionals & Internship Programme',
    organization: 'United Nations Careers',
    country: 'GLOBAL',
    type: 'Internship',
    category: 'International Organizations',
    officialUrl: 'https://careers.un.org/',
  },
  {
    id: 'job-global-gsoc',
    title: 'Google Summer of Code (Open Source Stipend)',
    organization: 'Google Open Source',
    country: 'GLOBAL',
    type: 'Remote',
    category: 'Software Engineering',
    officialUrl: 'https://summerofcode.withgoogle.com/',
  },
  {
    id: 'job-uk-grad',
    title: 'UK Graduate Route & Verified Student Part-Time Guidance',
    organization: 'UKCISA / Prospects UK',
    country: 'UK',
    type: 'Graduate',
    category: 'Graduate Careers',
    officialUrl: 'https://www.prospects.ac.uk/',
  },
  {
    id: 'job-de-makeit',
    title: 'Make It in Germany — Student & Graduate Jobs',
    organization: 'German Federal Government',
    country: 'DE',
    type: 'Part-Time',
    category: 'Engineering & IT',
    officialUrl: 'https://www.make-it-in-germany.com/en/',
  },
  {
    id: 'job-eu-eures', title: 'EURES — European Job Mobility Portal', organization: 'European Commission',
    country: 'GLOBAL', type: 'Graduate', category: 'Jobs Across Europe', officialUrl: 'https://eures.europa.eu/',
  },
  {
    id: 'job-ca-jobbank', title: 'Job Bank Canada — Student & Graduate Jobs', organization: 'Government of Canada',
    country: 'CA', type: 'Part-Time', category: 'Student Jobs', officialUrl: 'https://www.jobbank.gc.ca/',
  },
  {
    id: 'job-us-usajobs', title: 'USAJOBS — Federal Internships & Pathways', organization: 'U.S. Government',
    country: 'US', type: 'Internship', category: 'Government Internships', officialUrl: 'https://www.usajobs.gov/',
  },
  {
    id: 'job-au-seek', title: 'SEEK — Australia Graduate & Part-Time Jobs', organization: 'SEEK',
    country: 'AU', type: 'Part-Time', category: 'Graduate Careers', officialUrl: 'https://www.seek.com.au/',
  },
  {
    id: 'job-global-linkedin', title: 'LinkedIn Jobs — Internships & Remote Roles Worldwide', organization: 'LinkedIn',
    country: 'GLOBAL', type: 'Remote', category: 'All Categories', officialUrl: 'https://www.linkedin.com/jobs/',
  },
  {
    id: 'job-global-wellfound', title: 'Wellfound — Startup Jobs & Internships', organization: 'Wellfound',
    country: 'GLOBAL', type: 'Remote', category: 'Startups & Tech', officialUrl: 'https://wellfound.com/jobs',
  },
];

// Clearly labeled baseline estimates for Study Abroad Cost Calculator
export const STUDY_ABROAD_ESTIMATES: Record<
  Exclude<CountryCode, 'BD' | 'GLOBAL'>,
  {
    annualTuitionUSD: number;
    monthlyRentUSD: number;
    monthlyFoodUSD: number;
    monthlyTransportUSD: number;
    officialSourceNote: string;
    officialSourceUrl: string;
  }
> = {
  US: {
    annualTuitionUSD: 28000,
    monthlyRentUSD: 1100,
    monthlyFoodUSD: 450,
    monthlyTransportUSD: 120,
    officialSourceNote: 'EducationUSA Financial Planning Reference',
    officialSourceUrl: 'https://educationusa.state.gov/',
  },
  UK: {
    annualTuitionUSD: 24000,
    monthlyRentUSD: 950,
    monthlyFoodUSD: 380,
    monthlyTransportUSD: 130,
    officialSourceNote: 'UKCISA International Student Fee & Living Guide',
    officialSourceUrl: 'https://www.ukcisa.org.uk/',
  },
  CA: {
    annualTuitionUSD: 22000,
    monthlyRentUSD: 900,
    monthlyFoodUSD: 380,
    monthlyTransportUSD: 100,
    officialSourceNote: 'EduCanada Official Cost Guide',
    officialSourceUrl: 'https://www.educanada.ca/',
  },
  DE: {
    annualTuitionUSD: 1200, // Public universities largely tuition-free; semester fee ~300-400 EUR/sem
    monthlyRentUSD: 520,
    monthlyFoodUSD: 300,
    monthlyTransportUSD: 60,
    officialSourceNote: 'DAAD Cost of Living in Germany (Blocked Account benchmark)',
    officialSourceUrl: 'https://www.daad.de/en/studying-in-germany/living-in-germany/finances/',
  },
  AU: {
    annualTuitionUSD: 25000,
    monthlyRentUSD: 1050,
    monthlyFoodUSD: 400,
    monthlyTransportUSD: 120,
    officialSourceNote: 'Study Australia Official Living Cost Guide',
    officialSourceUrl: 'https://www.studyaustralia.gov.au/',
  },
  JP: {
    annualTuitionUSD: 6000,
    monthlyRentUSD: 450,
    monthlyFoodUSD: 320,
    monthlyTransportUSD: 80,
    officialSourceNote: 'JASSO Study in Japan Living Cost Guide',
    officialSourceUrl: 'https://www.studyinjapan.go.jp/en/',
  },
};

export const VERIFIED_HOUSING_DIRECTORIES: HousingDirectory[] = [
  {
    id: 'house-de',
    name: 'Deutsches Studierendenwerk (Official Student Dorms)',
    country: 'DE',
    city: 'Nationwide (Berlin, Munich, Aachen, etc.)',
    type: 'University Housing',
    officialUrl: 'https://www.studierendenwerke.de/en/',
    estimatedMonthlyRange: '€250 – €450 / month (Estimated)',
    notes: 'Apply 4–6 months before semester start directly via your local Studierendenwerk.',
  },
  {
    id: 'house-uk',
    name: 'UCAS Accommodation & University Halls Guide',
    country: 'UK',
    city: 'London, Manchester, Edinburgh, Birmingham',
    type: 'University Housing',
    officialUrl: 'https://www.ucas.com/student-life/accommodation',
    estimatedMonthlyRange: '£550 – £1,100 / month (Estimated)',
    notes: 'Always verify landlord deposit protection schemes in the UK.',
  },
  {
    id: 'house-ca',
    name: 'Places4Students (Official University Off-Campus Partner)',
    country: 'CA',
    city: 'Toronto, Vancouver, Waterloo, Montreal',
    type: 'Verified Student Portal',
    officialUrl: 'https://www.places4students.com/',
    estimatedMonthlyRange: 'CAD $800 – $1,500 / month (Estimated)',
    notes: 'Partnered directly with Canadian colleges and universities.',
  },
];

export const RENTAL_SAFETY_CHECKLIST = [
  'Never wire a security deposit or first month rent before verifying the lease and landlord identity.',
  'Prefer official university dormitories (Studierendenwerk, University Halls) for your first semester.',
  'Request a live video walkthrough if you are booking from abroad.',
  'Confirm whether utilities (heating, electricity, internet) are included ("Warmmiete" vs "Kaltmiete").',
  'Read local tenant rights (e.g., UK Deposit Protection, German Mieterschutzbund, Canadian Tenant Board).',
];

export const BOOK_RESOURCES: BookResource[] = [
  {
    id: 'book-openstax',
    title: 'OpenStax Peer-Reviewed University Textbooks',
    authorOrPublisher: 'Rice University',
    category: 'Global Textbook',
    level: 'Undergraduate / AP',
    officialUrl: 'https://openstax.org/',
    description: 'Free, peer-reviewed textbooks for Calculus, Physics, Biology, Economics, and Computer Science.',
  },
  {
    id: 'book-mit',
    title: 'MIT OpenCourseWare (Free Lecture Notes & Exams)',
    authorOrPublisher: 'Massachusetts Institute of Technology',
    category: 'Global Textbook',
    level: 'Undergraduate & Graduate',
    officialUrl: 'https://ocw.mit.edu/',
    description: 'Full university course materials, problem sets, and lecture notes.',
  },
  {
    id: 'book-britishcouncil',
    title: 'British Council Free IELTS Preparation Resources',
    authorOrPublisher: 'British Council',
    category: 'IELTS & TOEFL',
    level: 'IELTS Academic & General',
    officialUrl: 'https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-practice-tests',
    description: 'Official sample Listening, Reading, Writing, and Speaking practice tests.',
  },
  {
    id: 'book-ets',
    title: 'ETS Official TOEFL iBT Free Practice Tests',
    authorOrPublisher: 'ETS',
    category: 'IELTS & TOEFL',
    level: 'TOEFL iBT',
    officialUrl: 'https://www.ets.org/toefl/test-takers/ibt/prepare.html',
    description: 'Official TOEFL iBT sampler and section practice materials.',
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [];

export const STUDENT_DISCOUNTS = [
  {
    name: 'GitHub Student Developer Pack',
    benefit: 'Free developer tools, cloud credits, and domains with university email.',
    officialUrl: 'https://education.github.com/pack',
  },
  {
    name: 'JetBrains Educational License',
    benefit: 'Free professional IDEs (IntelliJ, PyCharm, WebStorm) for students.',
    officialUrl: 'https://www.jetbrains.com/community/education/',
  },
  {
    name: 'Notion Education Plus',
    benefit: 'Free Plus features for university students using an institutional email.',
    officialUrl: 'https://www.notion.so/product/notion-for-education',
  },
  {
    name: 'Figma Education Plan',
    benefit: 'Free Figma Professional features for verified students and educators.',
    officialUrl: 'https://www.figma.com/education/',
  },
];
