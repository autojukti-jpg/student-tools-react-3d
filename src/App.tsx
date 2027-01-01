import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';
import { AIStudyPage } from './pages/AIStudyPage';
import { StudyAbroadPage } from './pages/StudyAbroadPage';
import { CareerPage } from './pages/CareerPage';
import { CVBuilderPage } from './pages/CVBuilderPage';
import { BooksAndResearchPage } from './pages/BooksAndResearchPage';
import { CommunityPage } from './pages/CommunityPage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthPage } from './pages/AuthPage';
import { AdminPage } from './pages/AdminPage';

export const App: React.FC = () => {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <div className="flex min-h-screen flex-col bg-horizon-bg text-horizon-text">
              <Navbar />
              <main className="flex-1">
                <AnimatePresence mode="wait">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/ai-study" element={<AIStudyPage />} />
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
                  </Routes>
                </AnimatePresence>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AppProvider>
      </MotionConfig>
    </HelmetProvider>
  );
};

export default App;
