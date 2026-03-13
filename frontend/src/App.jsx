import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CareerPathwaysPage from './pages/CareerPathwaysPage';
import EmployerLandingPage from './pages/EmployerLandingPage';
import EducatorLandingPage from './pages/EducatorLandingPage';
import AmbassadorLandingPage from './pages/AmbassadorLandingPage';
import IntakeFlowPage from './pages/IntakeFlowPage';
import EmployerPortalPage from './pages/EmployerPortalPage';
import EmployerJobPostingPage from './pages/EmployerJobPostingPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminReportingPage from './pages/AdminReportingPage';
import LoginPage from './pages/LoginPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/career-pathways" element={<CareerPathwaysPage />} />
        <Route path="/employers" element={<EmployerLandingPage />} />
        <Route path="/educators" element={<EducatorLandingPage />} />
        <Route path="/ambassadors" element={<AmbassadorLandingPage />} />
        <Route path="/intake" element={<IntakeFlowPage />} />
        <Route path="/employer-portal" element={<EmployerPortalPage />} />
        <Route path="/employer-portal/post-job" element={<EmployerJobPostingPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/reports" element={<AdminReportingPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Layout>
  );
}
