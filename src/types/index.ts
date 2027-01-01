export type ThemeMode = 'light' | 'dark';
export type Language = 'en';
export type CountryCode = 'US' | 'UK' | 'CA' | 'DE' | 'AU' | 'JP' | 'GLOBAL';
export type UserRole = 'student' | 'moderator' | 'admin';
export type PlanTier = 'free' | 'premium';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  country: CountryCode;
  plan: PlanTier;
  university?: string;
  major?: string;
  learningGoals: string[];
  favouriteTools: string[];
  photoUrl?: string;
}

export interface Scholarship {
  id: string;
  title: string;
  provider: string;
  country: CountryCode;
  degreeLevel: 'Undergraduate' | 'Masters' | 'PhD' | 'Diploma';
  fundingType: 'Fully Funded' | 'Partially Funded';
  subjects: string[];
  deadline: string;
  eligibilitySummary: string;
  minGpa: number;
  officialUrl: string;
}

export interface JobOpportunity {
  id: string;
  title: string;
  organization: string;
  country: CountryCode;
  type: 'Internship' | 'Remote' | 'Part-Time' | 'Graduate';
  category: string;
  officialUrl: string;
  deadline?: string;
  status?: 'Saved' | 'Applied' | 'Interview' | 'Offer';
}

export interface GpaRecord {
  id: string;
  label: string;
  system: string;
  gpa: number;
  credits: number;
  createdAt: string;
}

export interface AssignmentTask {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  type: 'Assignment' | 'Exam' | 'Scholarship' | 'Project';
  completed: boolean;
}

export interface CommunityPost {
  id: string;
  userId?: string;
  author: string;
  group: string;
  groupType: string;
  title: string;
  content: string;
  createdAt: string;
  replies: number;
  acceptedAnswerId?: string | null;
  reported?: boolean;
  reportReason?: string;
}

export interface BookResource {
  id: string;
  title: string;
  authorOrPublisher: string;
  category: 'Admission Prep' | 'Global Textbook' | 'IELTS & TOEFL' | 'Research';
  level: string;
  officialUrl: string;
  description: string;
}

export interface HousingDirectory {
  id: string;
  name: string;
  country: CountryCode;
  city: string;
  type: 'University Housing' | 'Verified Student Portal' | 'Shared Housing Network';
  officialUrl: string;
  estimatedMonthlyRange: string;
  notes: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: 'All' | 'International';
  createdAt: string;
}

export interface CommunityAnswer {
  id: string;
  questionId: string;
  userId?: string;
  author: string;
  body: string;
  createdAt: string;
}
