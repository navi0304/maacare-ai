import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import LandingPage from './components/auth/LandingPage';
import RegisterPage from './components/auth/RegisterPage';
import LoginPage from './components/auth/LoginPage';
import ProfileCompletion from './components/auth/ProfileCompletion';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './components/dashboard/Dashboard';
import CheckInPage from './components/checkin/CheckInPage';
import CheckInResult from './components/checkin/CheckInResult';
import Analytics from './components/analytics/Analytics';
import WellnessHub from './components/wellness/WellnessHub';
import Companion from './components/companion/Companion';
import NotificationCenter from './components/notifications/NotificationCenter';
import GuardianManagement from './components/guardians/GuardianManagement';
import Settings from './components/settings/Settings';
import LoadingScreen from './components/ui/LoadingScreen';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function App() {
  const { user, mother, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  const needsProfileCompletion = user && mother && mother.profile_completion < 100;

  return (
    <Routes>
      <Route path="/" element={!user ? <LandingPage /> : needsProfileCompletion ? <Navigate to="/profile-completion" replace /> : <Navigate to="/dashboard" replace />} />
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/profile-completion" element={user && needsProfileCompletion ? <ProfileCompletion /> : <Navigate to="/dashboard" replace />} />
      <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="checkin" element={<CheckInPage />} />
        <Route path="checkin/result/:id" element={<CheckInResult />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="wellness" element={<WellnessHub />} />
        <Route path="companion" element={<Companion />} />
        <Route path="notifications" element={<NotificationCenter />} />
        <Route path="guardians" element={<GuardianManagement />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
