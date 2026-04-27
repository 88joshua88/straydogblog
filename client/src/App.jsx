import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AdventuresPage from './pages/AdventuresPage';
import CreateAdventurePage from './pages/CreateAdventurePage';
import AdventureDetailPage from './pages/AdventureDetailPage';
import SignUpPage from './pages/SignUpPage';
import LoginPage from './pages/LoginPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardLayout from './dashboard/DashboardLayout';
import DashboardHome from './dashboard/DashboardHome';
import DashboardProfile from './dashboard/DashboardProfile';
import DashboardTrips from './dashboard/DashboardTrips';
import DashboardSaved from './dashboard/DashboardSaved';
import DashboardSettings from './dashboard/DashboardSettings';

export default function App() {
  return (
    <Routes>
      {/* Dashboard — own layout, no public Navbar/Footer */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index           element={<DashboardHome />} />
        <Route path="profile"  element={<DashboardProfile />} />
        <Route path="trips"    element={<DashboardTrips />} />
        <Route path="saved"    element={<DashboardSaved />} />
        <Route path="settings" element={<DashboardSettings />} />
      </Route>

      {/* Public pages */}
      <Route path="/*" element={
        <div className="app">
          <Navbar />
          <main>
            <Routes>
              <Route path="/"                  element={<HomePage />} />
              <Route path="/adventures"        element={<AdventuresPage />} />
              <Route path="/adventures/create" element={<CreateAdventurePage />} />
              <Route path="/adventures/:id"    element={<AdventureDetailPage />} />
              <Route path="/signup"           element={<SignUpPage />} />
              <Route path="/login"            element={<LoginPage />} />
              <Route path="/verify-email"     element={<VerifyEmailPage />} />
              <Route path="/forgot-password"  element={<ForgotPasswordPage />} />
              <Route path="/reset-password"   element={<ResetPasswordPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      } />
    </Routes>
  );
}
