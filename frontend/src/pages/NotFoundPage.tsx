import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <>
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-heading">Page not found</h1>
      <Link
        className="mt-4 inline-flex min-h-11 items-center rounded-lg px-1 font-semibold text-primary underline underline-offset-4"
        to="/"
      >
        Return to CareerFlow
      </Link>
    </>
  );
}
