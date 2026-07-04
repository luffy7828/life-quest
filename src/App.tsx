// Main App Component with Routing

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './ui/components/layout/AppShell';
import { ToastProvider } from './ui/components/feedback/Toast';
import { StorageProvider } from './core/context/StorageContext';
import { AIProvider } from './core/context/AIContext';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { DomainsPage, DomainDetailPage, SkillDetailPage } from './modules/domains/DomainsPage';
import { NewTrainingPage } from './modules/training/TrainingPage';
import { JournalPage } from './modules/journal/JournalPage';
import { AchievementsPage } from './modules/achievements/AchievementsPage';
import { BossBattlesPage } from './modules/boss-battles/BossBattlesPage';
import { CalendarPage } from './modules/calendar/CalendarPage';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/domains" element={<DomainsPage />} />
      <Route path="/domains/:id" element={<DomainDetailPage />} />
      <Route path="/domains/:id/edit" element={<DomainDetailPage />} />
      <Route path="/domains/:id/skills/new" element={<DomainDetailPage />} />
      <Route path="/skills/:id" element={<SkillDetailPage />} />
      <Route path="/training" element={<DashboardPage />} />
      <Route path="/training/new" element={<NewTrainingPage />} />
      <Route path="/achievements" element={<AchievementsPage />} />
      <Route path="/boss" element={<BossBattlesPage />} />
      <Route path="/journal" element={<JournalPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/library" element={<DashboardPage />} />
      <Route path="/settings" element={<DashboardPage />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <StorageProvider>
        <AIProvider>
          <ToastProvider>
            <AppShell>
              <AppRoutes />
            </AppShell>
          </ToastProvider>
        </AIProvider>
      </StorageProvider>
    </BrowserRouter>
  );
}

export default App;
