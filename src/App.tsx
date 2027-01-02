import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageContainer, ToastProvider } from './components/ui';
import { SkeletonCard } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';

// Code-split secondary routes for faster initial load & Core Web Vitals
const AIStudyPage = lazy(() =>
  import('./pages/AIStudyPage').then((m) => ({ default: m.AIStudyPage }))
);
const IELTSPrepPage = lazy(() =>
  import('./pages/IELTSPrepPage').then((m) => ({ default: m.IELTSPrepPage }))
);
const CalculatorsPage = lazy(() =>
  import('./pages/CalculatorsPage').then((m) => ({ default: m.CalculatorsPage }))
);
const ScholarshipsPage = lazy(() =>
  import('./pages/ScholarshipsPage').then((m) => ({ default: m.ScholarshipsPage }))
);
const StudyAbroadPage = lazy(() =>
  import('./pages/StudyAbroadPage').then((m) => ({ default: m.StudyAbroadPage }))
);
const CareerPage = lazy(() =>
  import('./pages/CareerPage').then((m) => ({ default: m.CareerPage }))
);
const CVBuilderPage = lazy(() =>
  import('./pages/CVBuilderPage').then((m) => ({ default: m.CVBuilderPage }))
);
const BooksAndResearchPage = lazy(() =>
  import('./pages/BooksAndResearchPage').then((m) => ({ default: m.BooksAndResearchPage }))
);
const CommunityPage = lazy(() =>
  import('./pages/CommunityPage').then((m) => ({ default: m.CommunityPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const PrivacyPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.TermsPage })));

const RouteFallback = () => (
  <PageContainer>
    <div className="space-y-4">
      <SkeletonCard className="h-24" />
      <div className="grid gap-4 md:grid-cols-2">
        <SkeletonCard className="h-48" />
        <SkeletonCard className="h-48" />
      </div>
    </div>
  </PageContainer>
);

export const App: React.FC = () => {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <ToastProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <div className="flex min-h-screen flex-col bg-horizon-bg text-horizon-text">
                <Navbar />
                <main className="flex-1">
                  <Suspense fallback={<RouteFallback />}>
                    <AnimatePresence mode="wait">
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/ai-study" element={<AIStudyPage />} />
                        <Route path="/ielts-prep" element={<IELTSPrepPage />} />
                        <Route path="/calculators" element={<CalculatorsPage />} />
                        <Route path="/scholarships" element={<ScholarshipsPage />} />
                        <Route path="/study-abroad" element={<StudyAbroadPage />} />
                        <Route path="/career" element={<CareerPage />} />
                        <Route path="/cv-builder" element={<CVBuilderPage />} />
                        <Route path="/books" element={<BooksAndResearchPage />} />
                        <Route path="/community" element={<CommunityPage />} />
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/auth" element={<AuthPage />} />
                        <Route path="/admin" element={<AdminPage />} />
                        <Route path="/privacy" element={<PrivacyPage />} />
                        <Route path="/terms" element={<TermsPage />} />
                      </Routes>
                    </AnimatePresence>
                  </Suspense>
                </main>
                <Footer />
              </div>
            </BrowserRouter>
          </ToastProvider>
        </AppProvider>
      </MotionConfig>
    </HelmetProvider>
  );
};

export default App;
