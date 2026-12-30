import { LogOut } from 'lucide-react';
import { type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

const WORKSPACE_LINKS = [
  { label: 'Dashboard', to: '/workspace' },
  { label: 'Applications', to: '/applications' },
  { label: 'Interviews', to: '/interviews' },
  { label: 'Profile', to: '/profile' },
] as const;

export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    void navigate('/', { replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-heading">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-[72px] max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-2 sm:px-8 lg:px-10">
          <div className="flex items-center gap-6">
            <Link
              to="/workspace"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-heading"
            >
              <BrandMark size={32} />
              <span>CareerFlow</span>
            </Link>

            <nav aria-label="Workspace" className="flex items-center gap-4 text-sm font-semibold">
              {WORKSPACE_LINKS.map((item) => {
                const isActive =
                  location.pathname === item.to ||
                  (item.to === '/applications' && location.pathname.startsWith('/applications/'));
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={isActive ? 'text-primary' : 'text-secondary hover:text-primary'}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {session && (
              <span className="hidden text-sm font-medium text-secondary md:inline">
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

      <main className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
