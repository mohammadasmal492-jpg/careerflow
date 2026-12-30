import { Bell, CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

type ReminderState = 'UPCOMING' | 'DUE' | 'OVERDUE' | 'COMPLETED';

interface ReminderItem {
  id: string;
  applicationId: string;
  company: string;
  role: string;
  message: string;
  dueDate: string;
  completedAt: string | null;
  state: ReminderState;
}

const STATE_LABELS: Record<ReminderState, string> = {
  OVERDUE: 'Overdue',
  DUE: 'Due today',
  UPCOMING: 'Upcoming',
  COMPLETED: 'Completed',
};

const STATE_CLASSES: Record<ReminderState, string> = {
  OVERDUE: 'bg-[#FEE2E2] text-[#991B1B]',
  DUE: 'bg-warning-bg text-warning-text',
  UPCOMING: 'bg-primary-soft text-primary',
  COMPLETED: 'bg-success-bg text-success-text',
};

export function RemindersPage() {
  const { session } = useAuth();
  const [stateFilter, setStateFilter] = useState<ReminderState | ''>('');
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [announcement, setAnnouncement] = useState<string | null>(null);

  const loadReminders = useCallback(async (filter: ReminderState | '') => {
    setLoading(true);
    try {
      const url = filter
        ? `/api/v1/notifications?state=${encodeURIComponent(filter)}`
        : '/api/v1/notifications';
      const res = await fetch(url, { credentials: 'same-origin' });
      if (res.ok) {
        const body = (await res.json()) as { data?: ReminderItem[] };
        setReminders(body.data ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReminders(stateFilter);
  }, [loadReminders, stateFilter]);

  async function handleComplete(id: string) {
    if (!session) return;
    const res = await fetch(`/api/v1/notifications/${id}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': session.csrfToken,
      },
      body: JSON.stringify({ completed: true }),
    });
    if (res.ok) {
      setAnnouncement('Reminder marked complete.');
      await loadReminders(stateFilter);
    }
  }

  return (
    <WorkspaceLayout>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-heading">Application reminders</h1>
          <p className="mt-1 text-sm text-secondary">
            Stay on top of follow-ups and application deadlines.
          </p>
        </div>

        <div>
          <label htmlFor="reminder-state-filter" className="sr-only">
            Filter reminders
          </label>
          <select
            id="reminder-state-filter"
            value={stateFilter}
            onChange={(event) => setStateFilter(event.target.value as ReminderState | '')}
            className="min-h-11 rounded-lg border border-secondary bg-surface px-3.5 text-sm"
          >
            <option value="">Active reminders</option>
            <option value="OVERDUE">Overdue</option>
            <option value="DUE">Due today</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {announcement && (
        <p
          role="status"
          className="mt-5 rounded-lg bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
        >
          {announcement}
        </p>
      )}

      <section className="mt-6">
        {loading ? (
          <p role="status" className="text-sm text-secondary">
            Loading reminders…
          </p>
        ) : reminders.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <Bell size={28} aria-hidden="true" className="mx-auto text-secondary" />
            <p className="mt-3 text-base font-semibold text-heading">No reminders found.</p>
            <p className="mt-1 text-sm text-secondary">
              Add a follow-up reminder from any application detail page.
            </p>
            <Link
              to="/applications"
              data-surface="primary"
              className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface"
            >
              Go to applications
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {reminders.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${STATE_CLASSES[item.state]}`}
                    >
                      {STATE_LABELS[item.state]}
                    </span>
                    <span className="text-xs font-semibold text-secondary">Due {item.dueDate}</span>
                  </div>
                  <p className="mt-2 font-semibold text-heading">{item.message}</p>
                  <p className="mt-0.5 text-sm text-secondary">
                    {item.role} — {item.company}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/applications/${item.applicationId}`}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-3.5 text-sm font-semibold text-heading hover:text-primary"
                  >
                    Open application
                  </Link>
                  {item.state !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => void handleComplete(item.id)}
                      data-surface="primary"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-semibold text-surface hover:bg-primary-hover"
                    >
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>Mark complete</span>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </WorkspaceLayout>
  );
}
