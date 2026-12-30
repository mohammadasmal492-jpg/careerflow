import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { sanitizeReturnPath } from '../utils/safe-return';

export function ProtectedRoute() {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center justify-center px-4">
        <p role="status" className="text-sm font-medium text-secondary">
          Checking your session…
        </p>
      </main>
    );
  }

  if (!session) {
    const requested = sanitizeReturnPath(`${location.pathname}${location.search}`, '/workspace');
    const target = `/login?returnTo=${encodeURIComponent(requested)}`;
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
