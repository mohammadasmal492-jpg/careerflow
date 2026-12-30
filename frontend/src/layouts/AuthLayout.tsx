import { Link, Outlet } from 'react-router';
import { BrandMark } from '../components/BrandMark';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-heading">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between px-4 sm:px-8 lg:px-10">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-heading"
          >
            <BrandMark size={32} />
            <span>CareerFlow</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-10 sm:px-6">
        <section className="w-full rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
