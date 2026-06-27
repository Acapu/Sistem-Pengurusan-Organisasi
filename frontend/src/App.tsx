import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './layouts/Navbar';
import { Footer } from './layouts/Footer';
import { PrivateRoute } from './components/PrivateRoute';
// import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { CampaignPage } from './pages/CampaignPage';
import { CampaignsListPage } from './pages/CampaignsListPage';
import { CreateCampaignPage } from './pages/CreateCampaignPage';
import { DonorDashboard } from './pages/DonorDashboard';
import { OrgRegisterPage } from './pages/OrgRegisterPage';
import { OrgProfilePage } from './pages/OrgProfilePage';
import { OrgDashboardPage } from './pages/OrgDashboardPage';
import { OrgCampaignsPage } from './pages/OrgCampaignsPage';
import { ItemDonationsPage } from './pages/ItemDonationsPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { OrgSetupPage } from './pages/OrgSetupPage';
import { JoinOrgPage } from './pages/JoinOrgPage';
import { AdminDashboardPage, AdminUsersPage, AdminOrgsPage, AdminSettingsPage, AdminAuditPage, AdminOrgDetailPage } from './pages/AdminDashboardPage';
import { OrganizationsListPage } from './pages/OrganizationsListPage';
import { OrganizationPage } from './pages/OrganizationPage';
import { AboutPage } from './pages/AboutPage';
import { PaymentReturnPage } from './pages/PaymentReturnPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { MyTransactionsPage } from './pages/MyTransactionsPage';
import { useAuthStore } from './store/authStore';
import { Chatbot } from './components/Chatbot';
import { Toaster } from './components/Toast';

function App() {
  const init = useAuthStore((s) => s.init);
  useEffect(() => { init(); }, [init]);

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        Langkau ke kandungan utama
      </a>
      <Navbar />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Routes>
          {/* Root */}
          <Route path="/" element={<Navigate to="/campaigns" replace />} />

          {/* authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Campaign */}
          <Route path="/campaigns" element={<CampaignsListPage />} />
          <Route path="/campaigns/new" element={<PrivateRoute><CreateCampaignPage /></PrivateRoute>} />
          <Route path="/campaigns/:id/edit" element={<PrivateRoute><CreateCampaignPage /></PrivateRoute>} />
          <Route path="/campaigns/:id" element={<CampaignPage />} />

          {/* Donor */}
          <Route path="/dashboard"        element={<PrivateRoute><DonorDashboard /></PrivateRoute>} />
          <Route path="/my-transactions"  element={<PrivateRoute><MyTransactionsPage /></PrivateRoute>} />

          {/* Organisation */}
          <Route path="/org/setup"     element={<PrivateRoute><OrgSetupPage /></PrivateRoute>} />
          <Route path="/org/join"      element={<PrivateRoute><JoinOrgPage /></PrivateRoute>} />
          <Route path="/org/register"  element={<PrivateRoute><OrgRegisterPage /></PrivateRoute>} />
          <Route path="/org/profile"    element={<PrivateRoute><OrgProfilePage /></PrivateRoute>} />
          <Route path="/org/dashboard"  element={<PrivateRoute><OrgDashboardPage /></PrivateRoute>} />
          <Route path="/org/campaigns"  element={<PrivateRoute><OrgCampaignsPage /></PrivateRoute>} />
          <Route path="/donations/items" element={<PrivateRoute><ItemDonationsPage /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard"     element={<PrivateRoute><AdminDashboardPage /></PrivateRoute>} />
          <Route path="/admin/users"         element={<PrivateRoute><AdminUsersPage /></PrivateRoute>} />
          <Route path="/admin/organizations/:id" element={<PrivateRoute><AdminOrgDetailPage /></PrivateRoute>} />
          <Route path="/admin/organizations" element={<PrivateRoute><AdminOrgsPage /></PrivateRoute>} />
          <Route path="/admin/settings"      element={<PrivateRoute><AdminSettingsPage /></PrivateRoute>} />
          <Route path="/admin/audit"         element={<PrivateRoute><AdminAuditPage /></PrivateRoute>} />

          {/* User profile */}
          <Route path="/profile" element={<PrivateRoute><UserProfilePage /></PrivateRoute>} />

          {/* Notifications */}
          <Route path="/notifications" element={<PrivateRoute><NotificationsPage /></PrivateRoute>} />

          {/* Payment return */}
          <Route path="/payment/return" element={<PaymentReturnPage />} />

          {/* Public Page */}
          <Route path="/organizations" element={<OrganizationsListPage />} />
          <Route path="/organizations/:id" element={<OrganizationPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </main>
      <Footer />
      <Chatbot />
      <Toaster />
    </div>
  );
}

export default App;
 