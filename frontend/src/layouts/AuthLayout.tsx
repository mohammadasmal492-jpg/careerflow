import { Check, Moon, Sun } from 'lucide-react';
import { Link, Outlet } from 'react-router';
import { BrandMark } from '../components/BrandMark';
import { useTheme } from '../context/ThemeContext';

const AUTH_HIGHLIGHTS = [
  'Track every internship stage with timestamped history',
  'Schedule interviews in your local time zone',
  'Store private PDF CVs, skills, and career goals securely',
] as const;

export function AuthLayout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-heading lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <aside
        data-surface="dark"
        className="hidden flex-col justify-between bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] p-12 text-white lg:flex"
      >
        <Link
          to="/"
          className="inline-flex min-h-11 w-fit items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-white"
        >
          <BrandMark size={34} />
          <span>CareerFlow</span>
        </Link>

        <div className="my-8 max-w-md">
          <p className="text-xs font-bold tracking-wider text-indigo-300 uppercase">
            Student career workspace
          </p>
          <h2 className="mt-3 text-3xl leading-tight font-bold tracking-tight text-white">
            Every internship opportunity, organized in one calm workspace.
          </h2>
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-2xl">
            <img
              src="/images/hero-career-journey.jpg"
              alt="Student managing internship applications and offers in CareerFlow"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
          <ul className="mt-6 space-y-3.5">
            {AUTH_HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-indigo-200"
                >
                  <Check size={13} strokeWidth={2.5} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-slate-400">
          Private by default · Server-side sessions · WCAG 2.2 AA aligned
        </p>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="border-b border-border bg-background/85 backdrop-blur-md lg:border-b-0">
          <div className="mx-auto flex min-h-[72px] max-w-2xl items-center justify-between px-4 sm:px-8">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-heading lg:invisible"
            >
              <BrandMark size={32} />
              <span>CareerFlow</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface text-secondary transition-colors hover:border-secondary hover:text-heading"
            >
              {theme === 'dark' ? (
                <Sun size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-10 sm:px-6">
          <section className="w-full rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-card)] sm:p-9">
            <Outlet />
          </section>
        </main>
      </div>
    </div>
  );
}
