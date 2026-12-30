import { Outlet } from 'react-router';
import { BrandMark } from '../components/BrandMark';

export function FoundationLayout() {
  return (
    <main className="mx-auto grid min-h-screen max-w-xl place-items-center px-5 py-12">
      <section className="w-full rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <BrandMark size={40} />
        <Outlet />
      </section>
    </main>
  );
}
