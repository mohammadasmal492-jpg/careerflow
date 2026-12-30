import { Briefcase, User } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

export function WorkspacePage() {
  const { session } = useAuth();

  return (
    <WorkspaceLayout>
      <h1 className="text-3xl font-bold tracking-tight text-heading">Workspace</h1>
      <p className="mt-2 text-secondary">
        Signed in as <strong className="text-heading">{session?.user.email}</strong>. Choose a
        module below to manage your internship search.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Link
          to="/applications"
          className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] hover:border-primary"
        >
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary"
          >
            <Briefcase size={20} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-heading">Internship applications</h2>
          <p className="mt-1 text-sm text-secondary">
            Add opportunities, filter by recruiting stage, and track status history.
          </p>
        </Link>

        <Link
          to="/profile"
          className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] hover:border-primary"
        >
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary"
          >
            <User size={20} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-heading">Profile &amp; settings</h2>
          <p className="mt-1 text-sm text-secondary">
            Update academic details, time zone, verified email, and account settings.
          </p>
        </Link>
      </div>
    </WorkspaceLayout>
  );
}
