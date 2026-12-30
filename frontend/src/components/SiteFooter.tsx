import { BrandMark } from './BrandMark';
import { REPOSITORY_URL } from './SiteHeader';

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-8 lg:px-10">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-base font-bold text-heading"
        >
          <BrandMark size={32} />
          <span>CareerFlow</span>
        </a>

        <a
          href={REPOSITORY_URL}
          aria-label="CareerFlow GitHub repository"
          className="inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          GitHub repository
        </a>
      </div>
    </footer>
  );
}
