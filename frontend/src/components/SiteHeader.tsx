import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { BrandMark } from './BrandMark';

export const REPOSITORY_URL = 'https://github.com/mohammadasmal492-jpg/careerflow';

interface NavDestination {
  label: string;
  href: string;
  headingId: string;
}

const SECTION_LINKS: readonly NavDestination[] = [
  { label: 'Features', href: '#features', headingId: 'features-heading' },
  { label: 'How it works', href: '#how-it-works', headingId: 'how-it-works-heading' },
  { label: 'Benefits', href: '#benefits', headingId: 'benefits-heading' },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  function handleMobileSectionSelect(headingId: string) {
    setMenuOpen(false);
    const targetHeading = document.getElementById(headingId);
    if (targetHeading instanceof HTMLElement) {
      targetHeading.focus();
    }
  }

  return (
    <header className="border-b border-border bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-primary focus:px-4 focus:text-sm focus:font-semibold focus:text-surface"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-heading"
        >
          <BrandMark size={32} />
          <span>CareerFlow</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {SECTION_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-semibold text-heading hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={REPOSITORY_URL}
            aria-label="CareerFlow GitHub repository"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
          >
            <span>GitHub repository</span>
            <ArrowUpRight size={16} aria-hidden="true" className="text-secondary" />
          </a>
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            data-surface="primary"
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface hover:bg-primary-hover"
          >
            Create account
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label="Menu"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-heading md:hidden"
        >
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span>Menu</span>
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile primary"
          className="border-t border-border bg-surface px-4 py-3 sm:px-8 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {SECTION_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => handleMobileSectionSelect(item.headingId)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-heading hover:bg-background hover:text-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="pt-1">
              <a
                href={REPOSITORY_URL}
                aria-label="CareerFlow GitHub repository"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center justify-between rounded-lg border border-border bg-background px-3 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
              >
                <span>GitHub repository</span>
                <ArrowUpRight size={16} aria-hidden="true" className="text-secondary" />
              </a>
            </li>
            <li className="pt-1">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
              >
                Sign in
              </Link>
            </li>
            <li className="pt-1">
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                data-surface="primary"
                className="flex min-h-11 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-surface hover:bg-primary-hover"
              >
                Create account
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
