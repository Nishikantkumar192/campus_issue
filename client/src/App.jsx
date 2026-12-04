import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute, { getHomeRouteForRole } from './components/common/ProtectedRoute';
import AppShell from './components/layout/AppShell';
import LoginPage from './pages/LoginPage';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getHomeRouteForRole(user.role)} replace />;
}

function StudentPlaceholder({ title }) {
  return (
    <AppShell title={title} subtitle="Student issue reporting & live tracking">
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
        Student Portal shell ready. Full reporting and tracking views arrive in Phase 4.
      </div>
    </AppShell>
  );
}

function AuthorityPlaceholder({ title }) {
  return (
    <AppShell title={title} subtitle="Campus operations & priority command center">
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
        Authority Portal shell ready. Priority queue, assignment, and analytics arrive in Phases 5–6.
      </div>
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentPlaceholder title="Student Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/report"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentPlaceholder title="Report an Issue" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/issues"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentPlaceholder title="My Submitted Issues" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/authority/dashboard"
            element={
              <ProtectedRoute allowedRoles={['AUTHORITY', 'ADMIN']}>
                <AuthorityPlaceholder title="Authority Command Center" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/authority/issues"
            element={
              <ProtectedRoute allowedRoles={['AUTHORITY', 'ADMIN']}>
                <AuthorityPlaceholder title="All Campus Issues" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/authority/analytics"
            element={
              <ProtectedRoute allowedRoles={['AUTHORITY', 'ADMIN']}>
                <AuthorityPlaceholder title="Campus Analytics" />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
