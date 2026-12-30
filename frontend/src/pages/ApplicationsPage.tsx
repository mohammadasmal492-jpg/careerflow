import { Plus, Search } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';
import {
  APPLICATION_STAGES,
  type ApplicationRecord,
  type ApplicationStage,
  STAGE_BADGE_CLASSES,
  STAGE_LABELS,
} from '../utils/application-stages';

export function ApplicationsPage() {
  const { session } = useAuth();
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<ApplicationStage | ''>('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [stage, setStage] = useState<ApplicationStage>('SAVED');
  const [appliedDate, setAppliedDate] = useState('');
  const [opportunityUrl, setOpportunityUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchApplications = useCallback(async (q: string, stageValue: ApplicationStage | '') => {
    setLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (stageValue) params.set('stage', stageValue);
      const queryString = params.toString();
      const url = queryString ? `/api/v1/applications?${queryString}` : '/api/v1/applications';
      const res = await fetch(url, { credentials: 'same-origin' });
      if (!res.ok) {
        setLoadError('Could not load applications.');
        return;
      }
      const body = (await res.json()) as { data?: ApplicationRecord[] };
      setApplications(body.data ?? []);
    } catch {
      setLoadError('Could not reach the CareerFlow server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchApplications(searchQuery, stageFilter);
  }, [fetchApplications, searchQuery, stageFilter]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setFormError(null);

    if (!company.trim() || !role.trim()) {
      setFormError('Enter both company and role.');
      return;
    }
    if (stage !== 'SAVED' && !appliedDate) {
      setFormError('Enter an applied date for stages other than Saved.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/applications', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({
          company: company.trim(),
          role: role.trim(),
          stage,
          appliedDate: appliedDate || null,
          opportunityUrl: opportunityUrl.trim() || null,
          notes: notes.trim() || null,
        }),
      });

      if (res.ok) {
        setCompany('');
        setRole('');
        setStage('SAVED');
        setAppliedDate('');
        setOpportunityUrl('');
        setNotes('');
        setShowAddForm(false);
        await fetchApplications(searchQuery, stageFilter);
        return;
      }

      const body = (await res.json().catch(() => ({}))) as {
        error?: { message?: string; fields?: { message: string }[] };
      };
      setFormError(
        body.error?.fields?.[0]?.message ??
          body.error?.message ??
          'Could not save the application.',
      );
    } catch {
      setFormError('Could not reach the CareerFlow server.');
    } finally {
      setSubmitting(false);
    }
  }

  const hasFilters = Boolean(searchQuery.trim() || stageFilter);

  return (
    <WorkspaceLayout>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-heading">Applications</h1>
          <p className="mt-1 text-sm text-secondary">
            Track your internship roles, recruiting stages, and application dates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          data-surface="primary"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-surface hover:bg-primary-hover"
        >
          <Plus size={18} aria-hidden="true" />
          <span>{showAddForm ? 'Close form' : 'Add application'}</span>
        </button>
      </div>

      {showAddForm && (
        <section
          aria-labelledby="add-application-heading"
          className="mt-6 rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
        >
          <h2 id="add-application-heading" className="text-lg font-bold text-heading">
            New internship application
          </h2>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
            >
              {formError}
            </p>
          )}

          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="app-company" className="block text-sm font-semibold">
                  Company
                </label>
                <input
                  id="app-company"
                  type="text"
                  required
                  maxLength={120}
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                  placeholder="Example Studio"
                />
              </div>
              <div>
                <label htmlFor="app-role" className="block text-sm font-semibold">
                  Role
                </label>
                <input
                  id="app-role"
                  type="text"
                  required
                  maxLength={120}
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                  placeholder="Frontend intern"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="app-stage" className="block text-sm font-semibold">
                  Stage
                </label>
                <select
                  id="app-stage"
                  value={stage}
                  onChange={(event) => setStage(event.target.value as ApplicationStage)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                >
                  {APPLICATION_STAGES.map((item) => (
                    <option key={item} value={item}>
                      {STAGE_LABELS[item]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="app-date" className="block text-sm font-semibold">
                  Applied date {stage === 'SAVED' ? '(optional in Saved)' : '(required)'}
                </label>
                <input
                  id="app-date"
                  type="date"
                  required={stage !== 'SAVED'}
                  value={appliedDate}
                  onChange={(event) => setAppliedDate(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                />
              </div>
            </div>

            <div>
              <label htmlFor="app-url" className="block text-sm font-semibold">
                Opportunity URL (optional)
              </label>
              <input
                id="app-url"
                type="url"
                value={opportunityUrl}
                onChange={(event) => setOpportunityUrl(event.target.value)}
                placeholder="https://company.example/careers/intern"
                className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
              />
            </div>

            <div>
              <label htmlFor="app-notes" className="block text-sm font-semibold">
                Notes (optional)
              </label>
              <textarea
                id="app-notes"
                rows={3}
                maxLength={2000}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-secondary bg-surface p-3.5 text-base"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                data-surface="primary"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface hover:bg-primary-hover disabled:opacity-60"
              >
                {submitting ? 'Saving…' : 'Save application'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section
        aria-label="Search and filter applications"
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <label htmlFor="applications-search" className="sr-only">
            Search by company or role
          </label>
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-secondary"
          />
          <input
            id="applications-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search company or role…"
            className="min-h-11 w-full rounded-lg border border-secondary bg-surface pr-3.5 pl-10 text-sm"
          />
        </div>

        <div>
          <label htmlFor="applications-stage-filter" className="sr-only">
            Filter by stage
          </label>
          <select
            id="applications-stage-filter"
            value={stageFilter}
            onChange={(event) => setStageFilter(event.target.value as ApplicationStage | '')}
            className="min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm sm:w-52"
          >
            <option value="">All stages</option>
            {APPLICATION_STAGES.map((item) => (
              <option key={item} value={item}>
                {STAGE_LABELS[item]}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStageFilter('');
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
          >
            Clear filters
          </button>
        )}
      </section>

      <section className="mt-6">
        {loading ? (
          <p role="status" className="text-sm text-secondary">
            Loading applications…
          </p>
        ) : loadError ? (
          <p role="alert" className="text-sm font-medium text-[#991B1B]">
            {loadError}
          </p>
        ) : applications.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <p className="text-base font-semibold text-heading">
              {hasFilters
                ? 'No applications match your search or filter.'
                : 'No applications recorded yet.'}
            </p>
            <p className="mt-1 text-sm text-secondary">
              {hasFilters
                ? 'Try clearing your filters or searching a different keyword.'
                : 'Add your first internship opportunity to start tracking your progress.'}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStageFilter('');
                }}
                className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-heading"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                data-surface="primary"
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface"
              >
                Add your first application
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-card)]">
            <table className="hidden w-full border-collapse text-left md:table">
              <thead>
                <tr className="border-b border-border bg-background text-xs font-bold tracking-wide text-secondary uppercase">
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Applied date</th>
                  <th className="px-5 py-3">Stage</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {applications.map((item) => (
                  <tr key={item.id} className="hover:bg-background/60">
                    <td className="px-5 py-3.5 font-semibold text-heading">{item.company}</td>
                    <td className="px-5 py-3.5 text-secondary">{item.role}</td>
                    <td className="px-5 py-3.5 text-secondary">
                      {item.appliedDate ?? 'Not yet applied'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${STAGE_BADGE_CLASSES[item.stage]}`}
                      >
                        {STAGE_LABELS[item.stage]}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/applications/${item.id}`}
                        className="font-semibold text-primary underline underline-offset-4"
                      >
                        View details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-border md:hidden">
              {applications.map((item) => (
                <li key={item.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-heading">{item.role}</p>
                      <p className="text-sm text-secondary">{item.company}</p>
                      <p className="mt-1 text-xs text-secondary">
                        {item.appliedDate ?? 'Not yet applied'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-md px-2.5 py-1 text-xs font-semibold ${STAGE_BADGE_CLASSES[item.stage]}`}
                    >
                      {STAGE_LABELS[item.stage]}
                    </span>
                  </div>
                  <div className="mt-3">
                    <Link
                      to={`/applications/${item.id}`}
                      className="text-sm font-semibold text-primary underline underline-offset-4"
                    >
                      View details
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </WorkspaceLayout>
  );
}
