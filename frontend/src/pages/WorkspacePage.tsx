import { Award, Briefcase, Calendar, CheckCircle2, Plus, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';
import {
  APPLICATION_STAGES,
  type ApplicationStage,
  STAGE_BADGE_CLASSES,
  STAGE_LABELS,
} from '../utils/application-stages';

interface ApplicationStatistics {
  total: number;
  byStage: Record<ApplicationStage, number>;
}

interface InterviewSummary {
  id: string;
  applicationId: string;
  company: string;
  role: string;
  scheduledAt: string;
}

export function WorkspacePage() {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [stats, setStats] = useState<ApplicationStatistics | null>(null);
  const [upcomingInterviews, setUpcomingInterviews] = useState<InterviewSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(async (from: string, to: string) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const statsUrl = params.toString()
        ? `/api/v1/statistics/applications?${params.toString()}`
        : '/api/v1/statistics/applications';

      const [statsRes, interviewsRes] = await Promise.all([
        fetch(statsUrl, { credentials: 'same-origin' }),
        fetch('/api/v1/interviews?limit=5', { credentials: 'same-origin' }),
      ]);

      if (!statsRes.ok) {
        const body = (await statsRes.json().catch(() => ({}))) as { error?: { message?: string } };
        setErrorMessage(body.error?.message ?? 'Could not load dashboard metrics.');
        return;
      }

      const statsBody = (await statsRes.json()) as { data?: ApplicationStatistics };
      setStats(statsBody.data ?? null);

      if (interviewsRes.ok) {
        const interviewsBody = (await interviewsRes.json()) as { data?: InterviewSummary[] };
        setUpcomingInterviews(interviewsBody.data ?? []);
      }
    } catch {
      setErrorMessage('Could not reach the CareerFlow server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(fromDate, toDate);
  }, [loadDashboard, fromDate, toDate]);

  const maxStageCount = stats
    ? Math.max(1, ...APPLICATION_STAGES.map((stage) => stats.byStage[stage]))
    : 1;

  return (
    <WorkspaceLayout>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-heading">Dashboard</h1>
          <p className="mt-1 text-sm text-secondary">
            Overview of your internship pipeline and scheduled interviews.
          </p>
        </div>

        <Link
          to="/applications"
          data-surface="primary"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-surface shadow-sm shadow-primary/25 transition-all hover:bg-primary-hover"
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add application</span>
        </Link>
      </div>

      <section
        aria-label="Filter dashboard by applied date"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
      >
        <div>
          <label htmlFor="stats-from" className="block text-xs font-semibold text-secondary">
            Applied from
          </label>
          <input
            id="stats-from"
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className="mt-1 min-h-11 rounded-xl border border-border bg-background px-3 text-sm text-heading"
          />
        </div>
        <div>
          <label htmlFor="stats-to" className="block text-xs font-semibold text-secondary">
            Applied to
          </label>
          <input
            id="stats-to"
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
            className="mt-1 min-h-11 rounded-xl border border-border bg-background px-3 text-sm text-heading"
          />
        </div>
        {(fromDate || toDate) && (
          <button
            type="button"
            onClick={() => {
              setFromDate('');
              setToDate('');
            }}
            className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 text-sm font-semibold text-heading hover:border-secondary"
          >
            Clear dates
          </button>
        )}
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => void loadDashboard(fromDate, toDate)}
            className="font-semibold underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p role="status" className="mt-6 text-sm text-secondary">
          Loading dashboard metrics…
        </p>
      ) : stats ? (
        <>
          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:border-primary/30">
              <div className="flex items-center justify-between">
                <dt className="text-xs font-bold tracking-wide text-secondary uppercase">
                  Total applications
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary"
                >
                  <Briefcase size={18} />
                </span>
              </div>
              <dd className="mt-3 text-3xl font-bold text-heading">{stats.total}</dd>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:border-primary/30">
              <div className="flex items-center justify-between">
                <dt className="text-xs font-bold tracking-wide text-secondary uppercase">
                  Shortlisted
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-warning-bg text-warning-text"
                >
                  <Sparkles size={18} />
                </span>
              </div>
              <dd className="mt-3 text-3xl font-bold text-heading">{stats.byStage.SHORTLISTED}</dd>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:border-primary/30">
              <div className="flex items-center justify-between">
                <dt className="text-xs font-bold tracking-wide text-secondary uppercase">
                  Interview scheduled
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-success-bg text-success-text"
                >
                  <CheckCircle2 size={18} />
                </span>
              </div>
              <dd className="mt-3 text-3xl font-bold text-heading">
                {stats.byStage.INTERVIEW_SCHEDULED}
              </dd>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:border-primary/30">
              <div className="flex items-center justify-between">
                <dt className="text-xs font-bold tracking-wide text-secondary uppercase">
                  Offers received
                </dt>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary"
                >
                  <Award size={18} />
                </span>
              </div>
              <dd className="mt-3 text-3xl font-bold text-primary">
                {stats.byStage.OFFER_RECEIVED}
              </dd>
            </div>
          </dl>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section
              aria-labelledby="stage-breakdown-heading"
              className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 id="stage-breakdown-heading" className="text-lg font-bold text-heading">
                  Stage breakdown
                </h2>
                <Link
                  to="/applications"
                  className="text-sm font-semibold text-primary underline underline-offset-4"
                >
                  Open tracker
                </Link>
              </div>

              {stats.total === 0 ? (
                <div className="mt-8 rounded-xl bg-background/70 p-6 text-center">
                  <Briefcase size={24} aria-hidden="true" className="mx-auto text-secondary" />
                  <p className="mt-2 text-sm font-medium text-secondary">
                    No applications in this range yet.
                  </p>
                </div>
              ) : (
                <ul className="mt-5 space-y-3.5">
                  {APPLICATION_STAGES.map((stage) => {
                    const count = stats.byStage[stage];
                    const widthPct = Math.round((count / maxStageCount) * 100);
                    return (
                      <li key={stage} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STAGE_BADGE_CLASSES[stage]}`}
                          >
                            {STAGE_LABELS[stage]}
                          </span>
                          <span className="font-bold text-heading">{count}</span>
                        </div>
                        <div
                          aria-hidden="true"
                          className="h-2 w-full overflow-hidden rounded-full bg-background"
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-[#7C3AED] transition-all"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section
              aria-labelledby="upcoming-interviews-heading"
              className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 id="upcoming-interviews-heading" className="text-lg font-bold text-heading">
                  Scheduled interviews
                </h2>
                <Link
                  to="/interviews"
                  className="text-sm font-semibold text-primary underline underline-offset-4"
                >
                  View calendar
                </Link>
              </div>

              {upcomingInterviews.length === 0 ? (
                <div className="mt-8 rounded-xl bg-background/70 p-6 text-center">
                  <Calendar size={24} aria-hidden="true" className="mx-auto text-secondary" />
                  <p className="mt-2 text-sm font-medium text-secondary">
                    No scheduled interviews yet.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {upcomingInterviews.map((item) => (
                    <li key={item.id} className="py-3.5">
                      <p className="text-xs font-semibold text-primary">
                        {new Date(item.scheduledAt).toLocaleString()}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-heading">
                        {item.role} — {item.company}
                      </p>
                      <Link
                        to={`/applications/${item.applicationId}`}
                        className="mt-1 inline-block text-xs font-semibold text-primary underline underline-offset-4"
                      >
                        View application
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      ) : null}
    </WorkspaceLayout>
  );
}
