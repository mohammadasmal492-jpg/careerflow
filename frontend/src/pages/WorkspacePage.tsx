import { LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

export function WorkspacePage() {
  const { session, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    void navigate('/', { replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-heading">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          <div className="flex items-center gap-6">
            <Link
              to="/workspace"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-heading"
            >
              <BrandMark size={32} />
              <span>CareerFlow</span>
            </Link>
            <nav aria-label="Workspace" className="flex items-center gap-4 text-sm font-semibold">
              <Link to="/workspace" aria-current="page" className="text-primary">
                Workspace
              </Link>
              <Link to="/profile" className="text-secondary hover:text-primary">
                Profile
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {session && (
              <span className="hidden text-sm font-medium text-secondary sm:inline">
                {session.user.email}
              </span>
            )}
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 lg:px-10">
        <h1 className="text-3xl font-bold tracking-tight text-heading">Workspace</h1>
        {loading ? (
          <p className="mt-3 text-secondary">Checking your session…</p>
        ) : session ? (
          <p className="mt-3 text-secondary">
            Signed in as <strong className="text-heading">{session.user.email}</strong>. Your
            private career management modules will appear here.
          </p>
        ) : (
          <p className="mt-3 text-secondary">
            You are not signed in.{' '}
            <Link to="/login" className="font-semibold text-primary underline underline-offset-4">
              Sign in
            </Link>
          </p>
        )}
      </main>
    </div>
  );
}
