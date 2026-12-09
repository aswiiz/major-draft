import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout'
import PortalLayout from './components/layout/PortalLayout'
import { RequireRole } from './lib/auth'

/* Public */
import Home from './pages/public/Home'
import About from './pages/public/About'
import HowItWorks from './pages/public/HowItWorks'
import Contact from './pages/public/Contact'
import HelpCenter from './pages/public/HelpCenter'
import Privacy from './pages/public/Privacy'
import Terms from './pages/public/Terms'
import Emergency from './pages/public/Emergency'
import NotFound from './pages/NotFound'

/* Auth */
import LoginPage from './pages/auth/LoginPage'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import VerifyOtp from './pages/auth/VerifyOtp'

/* Family */
import FamilyDashboard from './pages/family/FamilyDashboard'
import NewReport from './pages/family/NewReport'
import MyReports from './pages/family/MyReports'
import ReportDetails from './pages/family/ReportDetails'
import FamilyAlerts from './pages/family/Alerts'
import FamilyNotifications from './pages/family/Notifications'
import FamilyProfile from './pages/family/Profile'
import FamilySecurity from './pages/family/Security'
import PrivacySettings from './pages/family/PrivacySettings'
import FamilyHelp from './pages/family/FamilyHelp'

/* Police */
import PoliceDashboard from './pages/police/PoliceDashboard'
import PoliceCases from './pages/police/PoliceCases'
import PoliceCaseDetails from './pages/police/PoliceCaseDetails'
import PoliceNewReports from './pages/police/PoliceNewReports'
import DetectionCenter from './pages/police/DetectionCenter'
import PoliceCctv from './pages/police/PoliceCctv'
import MapTracking from './pages/police/MapTracking'
import PoliceVerify from './pages/police/PoliceVerify'
import PoliceRescue from './pages/police/PoliceRescue'
import InvestigationHistory from './pages/police/InvestigationHistory'
import PoliceAnalytics from './pages/police/PoliceAnalytics'
import PoliceNotifications from './pages/police/PoliceNotifications'
import PoliceProfile from './pages/police/PoliceProfile'

/* Admin */
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagement from './pages/admin/UserManagement'
import OfficerManagement from './pages/admin/OfficerManagement'
import StationManagement from './pages/admin/StationManagement'
import CameraManagement from './pages/admin/CameraManagement'
import AiConfig from './pages/admin/AiConfig'
import SystemMonitoring from './pages/admin/SystemMonitoring'
import AuditLogs from './pages/admin/AuditLogs'
import NotificationConfig from './pages/admin/NotificationConfig'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import SystemSettings from './pages/admin/SystemSettings'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function Portal({ role, children }) {
  return (
    <RequireRole role={role}>
      <PortalLayout role={role} />
    </RequireRole>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* ---------- Public website ---------- */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="contact" element={<Contact />} />
          <Route path="help" element={<HelpCenter />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="emergency" element={<Emergency />} />
        </Route>

        {/* ---------- Authentication ---------- */}
        <Route path="/login/family" element={<LoginPage role="family" />} />
        <Route path="/login/police" element={<LoginPage role="police" />} />
        <Route path="/login/admin" element={<LoginPage role="admin" />} />
        <Route path="/login" element={<Navigate to="/login/family" replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />

        {/* ---------- Family portal ---------- */}
        <Route path="/family" element={<Portal role="family" />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<FamilyDashboard />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="reports/new" element={<NewReport />} />
          <Route path="reports/:caseId" element={<ReportDetails />} />
          <Route path="alerts" element={<FamilyAlerts />} />
          <Route path="notifications" element={<FamilyNotifications />} />
          <Route path="profile" element={<FamilyProfile />} />
          <Route path="security" element={<FamilySecurity />} />
          <Route path="privacy" element={<PrivacySettings />} />
          <Route path="help" element={<FamilyHelp />} />
        </Route>

        {/* ---------- Police portal ---------- */}
        <Route path="/police" element={<Portal role="police" />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PoliceDashboard />} />
          <Route path="cases" element={<PoliceCases />} />
          <Route path="cases/:caseId" element={<PoliceCaseDetails />} />
          <Route path="reports" element={<PoliceNewReports />} />
          <Route path="detections" element={<DetectionCenter />} />
          <Route path="cctv" element={<PoliceCctv />} />
          <Route path="map" element={<MapTracking />} />
          <Route path="verify" element={<PoliceVerify />} />
          <Route path="verify/:detectionId" element={<PoliceVerify />} />
          <Route path="rescue" element={<PoliceRescue />} />
          <Route path="history" element={<InvestigationHistory />} />
          <Route path="analytics" element={<PoliceAnalytics />} />
          <Route path="notifications" element={<PoliceNotifications />} />
          <Route path="profile" element={<PoliceProfile />} />
        </Route>

        {/* ---------- Administrator portal ---------- */}
        <Route path="/admin" element={<Portal role="admin" />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="officers" element={<OfficerManagement />} />
          <Route path="stations" element={<StationManagement />} />
          <Route path="cameras" element={<CameraManagement />} />
          <Route path="ai-config" element={<AiConfig />} />
          <Route path="monitoring" element={<SystemMonitoring />} />
          <Route path="audit" element={<AuditLogs />} />
          <Route path="notifications" element={<NotificationConfig />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="settings" element={<SystemSettings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
