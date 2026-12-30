import { Link } from 'react-router';
import { BrandMark } from './BrandMark';
import { REPOSITORY_URL } from './SiteHeader';

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-8 px-4 py-12 sm:px-8 md:flex-row md:items-center lg:px-10">
        <div>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-lg font-bold text-heading"
          >
            <BrandMark size={32} />
            <span>CareerFlow</span>
          </a>
          <p className="mt-1.5 max-w-xs text-sm text-secondary">
            Internship &amp; career management workspace built for students and job seekers.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <a href="#features" className="font-medium text-secondary hover:text-primary">
            Features
          </a>
          <a href="#how-it-works" className="font-medium text-secondary hover:text-primary">
            How it works
          </a>
          <a href="#benefits" className="font-medium text-secondary hover:text-primary">
            Benefits
          </a>
          <Link to="/login" className="font-medium text-secondary hover:text-primary">
            Sign in
          </Link>
          <Link to="/register" className="font-medium text-secondary hover:text-primary">
            Create account
          </Link>
          <a
            href={REPOSITORY_URL}
            aria-label="CareerFlow GitHub repository"
            className="inline-flex min-h-11 items-center rounded-lg px-1 font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            GitHub repository
          </a>
        </nav>
      </div>
    </footer>
  );
}
