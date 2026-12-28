import { Route, Routes } from 'react-router';
import { AuthPage } from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { LinkStatsPage } from './pages/LinkStatsPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth/:type" element={<AuthPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/dashboard/:shortCode" element={<LinkStatsPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
