import { ArrowUpRight } from 'lucide-react';

export function FoundationPage() {
  return (
    <>
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-heading">CareerFlow</h1>
      <p className="mt-2 leading-relaxed text-secondary">
        Frontend foundation for the internship and career management project.
      </p>
      <a
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg px-1 font-semibold text-primary underline underline-offset-4"
        href="https://github.com/mohammadasmal492-jpg/careerflow"
      >
        Project repository <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </>
  );
}
