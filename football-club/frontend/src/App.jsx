import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersPage from './pages/admin/UsersPage';
import PlayersPage from './pages/admin/PlayersPage';
import CoachesPage from './pages/admin/CoachesPage';
import MatchesPage from './pages/admin/MatchesPage';

// Coach Pages
import CoachDashboard from './pages/coach/CoachDashboard';
import CoachPlayersPage from './pages/coach/CoachPlayersPage';
import CoachMatchesPage from './pages/coach/CoachMatchesPage';
import CoachAttendancePage from './pages/coach/CoachAttendancePage';
import CoachPerformancePage from './pages/coach/CoachPerformancePage';

// Player Pages
import PlayerDashboard from './pages/player/PlayerDashboard';

// Accountant Pages
import AccountantDashboard from './pages/accountant/AccountantDashboard';
import FinancePage from './pages/accountant/FinancePage';

// Common
import ProfilePage from './pages/ProfilePage';
import AttendancePage from './pages/AttendancePage';
import PerformancePage from './pages/PerformancePage';
import SchedulePage from './pages/SchedulePage';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const RoleRouter = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const routes = { admin: '/admin', coach: '/coach', player: '/player', accountant: '/accountant' };
  return <Navigate to={routes[user.role] || '/login'} replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background: '#1e2139', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }, success: { iconTheme: { primary: '#3b67ff', secondary: '#fff' } } }} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RoleRouter />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="players" element={<PlayersPage />} />
            <Route path="coaches" element={<CoachesPage />} />
            <Route path="matches" element={<MatchesPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="performance" element={<PerformancePage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Coach Routes */}
          <Route path="/coach" element={<ProtectedRoute roles={['coach']}><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<CoachDashboard />} />
            <Route path="players" element={<CoachPlayersPage />} />
            <Route path="matches" element={<CoachMatchesPage />} />
            <Route path="attendance" element={<CoachAttendancePage />} />
            <Route path="performance" element={<CoachPerformancePage />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Player Routes */}
          <Route path="/player" element={<ProtectedRoute roles={['player']}><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<PlayerDashboard />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Accountant Routes */}
          <Route path="/accountant" element={<ProtectedRoute roles={['accountant']}><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<AccountantDashboard />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
