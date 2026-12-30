import {
  Bell,
  Briefcase,
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  Target,
  User,
  X,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const WORKSPACE_LINKS = [
  { label: 'Dashboard', to: '/workspace', icon: LayoutDashboard },
  { label: 'Applications', to: '/applications', icon: Briefcase },
  { label: 'Interviews', to: '/interviews', icon: Calendar },
  { label: 'Career', to: '/career', icon: Target },
  { label: 'Reminders', to: '/reminders', icon: Bell },
  { label: 'Profile', to: '/profile', icon: User },
] as const;

export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    void navigate('/', { replace: true });
  }

  const userEmail = session?.user.email ?? '';
  const avatarLetter = (session?.user.name || userEmail || 'C').slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen bg-background text-heading lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Desktop persistent sidebar */}
      <aside className="hidden flex-col justify-between border-r border-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div>
          <div className="flex h-[72px] items-center border-b border-border px-6">
            <Link
              to="/workspace"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-heading"
            >
              <BrandMark size={32} />
              <span>CareerFlow</span>
            </Link>
          </div>

          <nav aria-label="Workspace" className="p-4">
            <p className="px-3 text-[11px] font-bold tracking-wider text-secondary uppercase">
              Workspace
            </p>
            <ul className="mt-2.5 space-y-1">
              {WORKSPACE_LINKS.map(({ label, to, icon: Icon }) => {
                const isActive =
                  location.pathname === to ||
                  (to === '/applications' && location.pathname.startsWith('/applications/'));
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-primary-soft text-primary'
                          : 'text-secondary hover:bg-background hover:text-heading'
                      }`}
                    >
                      <Icon size={18} aria-hidden="true" className="shrink-0" />
                      <span>{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="border-t border-border p-4">
          {userEmail && (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-background px-3 py-2.5">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-surface"
              >
                {avatarLetter}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-heading">
                  {session?.user.name || 'Student account'}
                </p>
                <p className="truncate text-[11px] text-secondary">{userEmail}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-secondary transition-colors hover:border-secondary hover:text-heading"
            >
              {theme === 'dark' ? (
                <Sun size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-sm font-semibold text-heading transition-colors hover:border-secondary hover:text-primary"
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content area + mobile header */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md lg:hidden">
          <div className="flex min-h-[68px] items-center justify-between gap-3 px-4 sm:px-6">
            <Link
              to="/workspace"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight text-heading"
            >
              <BrandMark size={30} />
              <span>CareerFlow</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background text-heading"
              >
                {theme === 'dark' ? (
                  <Sun size={16} aria-hidden="true" />
                ) : (
                  <Moon size={16} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-controls="workspace-mobile-nav"
                aria-label="Workspace menu"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-heading"
              >
                {mobileMenuOpen ? (
                  <X size={18} aria-hidden="true" />
                ) : (
                  <Menu size={18} aria-hidden="true" />
                )}
                <span>Menu</span>
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav
              id="workspace-mobile-nav"
              aria-label="Mobile workspace"
              className="border-t border-border bg-surface px-4 py-3 shadow-lg"
            >
              <ul className="space-y-1">
                {WORKSPACE_LINKS.map(({ label, to, icon: Icon }) => {
                  const isActive =
                    location.pathname === to ||
                    (to === '/applications' && location.pathname.startsWith('/applications/'));
                  return (
                    <li key={to}>
                      <Link
                        to={to}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold ${
                          isActive
                            ? 'bg-primary-soft text-primary'
                            : 'text-heading hover:bg-background'
                        }`}
                      >
                        <Icon size={17} aria-hidden="true" />
                        <span>{label}</span>
                      </Link>
                    </li>
                  );
                })}
                <li className="pt-2">
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-heading"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
