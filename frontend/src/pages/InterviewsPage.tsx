import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

interface InterviewRecord {
  id: string;
  applicationId: string;
  company: string;
  role: string;
  scheduledAt: string;
  notes: string | null;
  canceledAt: string | null;
}

function getMonthBounds(year: number, monthIndex: number) {
  const from = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0));
  const to = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0));
  return { from: from.toISOString(), to: to.toISOString() };
}

function toLocalDateTimeInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function InterviewsPage() {
  const { session } = useAuth();
  const initialDate = new Date();
  const [year, setYear] = useState(initialDate.getFullYear());
  const [monthIndex, setMonthIndex] = useState(initialDate.getMonth());
  const [timeZone, setTimeZone] = useState('Asia/Colombo');

  const [interviews, setInterviews] = useState<InterviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDateTime, setEditDateTime] = useState('');
  const [editNotes, setEditNotes] = useState('');

  useEffect(() => {
    let active = true;
    async function loadTimeZone() {
      try {
        const res = await fetch('/api/v1/profile', { credentials: 'same-origin' });
        if (res.ok) {
          const body = (await res.json()) as { data?: { timeZone?: string } };
          if (active && body.data?.timeZone) setTimeZone(body.data.timeZone);
        }
      } catch {
        // Default Asia/Colombo
      }
    }
    void loadTimeZone();
    return () => {
      active = false;
    };
  }, []);

  const loadInterviews = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const { from, to } = getMonthBounds(year, monthIndex);
      const params = new URLSearchParams({ from, to });
      const res = await fetch(`/api/v1/interviews?${params.toString()}`, {
        credentials: 'same-origin',
      });
      if (!res.ok) {
        setErrorMessage('Could not load interviews.');
        return;
      }
      const body = (await res.json()) as { data?: InterviewRecord[] };
      setInterviews(body.data ?? []);
    } catch {
      setErrorMessage('Could not reach the CareerFlow server.');
    } finally {
      setLoading(false);
    }
  }, [year, monthIndex]);

  useEffect(() => {
    void loadInterviews();
  }, [loadInterviews]);

  function changeMonth(delta: number) {
    const next = new Date(Date.UTC(year, monthIndex + delta, 1));
    setYear(next.getUTCFullYear());
    setMonthIndex(next.getUTCMonth());
  }

  function startEdit(item: InterviewRecord) {
    setEditingId(item.id);
    setEditDateTime(toLocalDateTimeInputValue(item.scheduledAt));
    setEditNotes(item.notes ?? '');
  }

  async function handleSaveEdit(event: FormEvent<HTMLFormElement>, interviewId: string) {
    event.preventDefault();
    if (!session) return;
    setErrorMessage(null);
    try {
      const iso = new Date(editDateTime).toISOString();
      const res = await fetch(`/api/v1/interviews/${interviewId}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({
          scheduledAt: iso,
          notes: editNotes.trim() || null,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        await loadInterviews();
        return;
      }
      setErrorMessage('Could not update interview.');
    } catch {
      setErrorMessage('Could not reach the CareerFlow server.');
    }
  }

  async function handleCancel(interviewId: string) {
    if (!session) return;
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/v1/interviews/${interviewId}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'X-CSRF-Token': session.csrfToken },
      });
      if (res.status === 204 || res.ok) {
        await loadInterviews();
        return;
      }
      setErrorMessage('Could not cancel interview.');
    } catch {
      setErrorMessage('Could not reach the CareerFlow server.');
    }
  }

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, monthIndex, 1)));

  function formatInstant(iso: string) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone,
      }).format(new Date(iso));
    } catch {
      return new Date(iso).toLocaleString();
    }
  }

  return (
    <WorkspaceLayout>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-heading">Interview calendar</h1>
          <p className="mt-1 text-sm text-secondary">
            Showing scheduled interviews in <strong className="text-heading">{timeZone}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface text-heading hover:border-secondary"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span className="min-w-36 text-center text-sm font-bold text-heading">{monthLabel}</span>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface text-heading hover:border-secondary"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="mt-5 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
        >
          {errorMessage}
        </p>
      )}

      <section aria-label="Interview agenda" className="mt-6">
        {loading ? (
          <p role="status" className="text-sm text-secondary">
            Loading interviews…
          </p>
        ) : interviews.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <Calendar size={28} aria-hidden="true" className="mx-auto text-secondary" />
            <p className="mt-3 text-base font-semibold text-heading">
              No interviews scheduled in {monthLabel}.
            </p>
            <p className="mt-1 text-sm text-secondary">
              Open any application to schedule an interview conversation.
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
          <ol className="space-y-4">
            {interviews.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                {editingId === item.id ? (
                  <form
                    onSubmit={(event) => void handleSaveEdit(event, item.id)}
                    className="space-y-3"
                  >
                    <p className="font-semibold text-heading">
                      Reschedule: {item.role} at {item.company}
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`dt-${item.id}`} className="block text-sm font-semibold">
                          Date &amp; time
                        </label>
                        <input
                          id={`dt-${item.id}`}
                          type="datetime-local"
                          required
                          value={editDateTime}
                          onChange={(event) => setEditDateTime(event.target.value)}
                          className="mt-1 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor={`notes-${item.id}`} className="block text-sm font-semibold">
                          Notes
                        </label>
                        <input
                          id={`notes-${item.id}`}
                          type="text"
                          value={editNotes}
                          onChange={(event) => setEditNotes(event.target.value)}
                          className="mt-1 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        data-surface="primary"
                        className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {formatInstant(item.scheduledAt)}
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-heading">
                        {item.role} — {item.company}
                      </h2>
                      {item.notes && <p className="mt-1 text-sm text-secondary">{item.notes}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/applications/${item.applicationId}`}
                        className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-3.5 text-sm font-semibold text-heading hover:text-primary"
                      >
                        View application
                      </Link>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-3.5 text-sm font-semibold text-heading hover:text-primary"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCancel(item.id)}
                        className="inline-flex min-h-11 items-center rounded-lg border border-[#991B1B]/40 px-3.5 text-sm font-semibold text-[#991B1B]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </WorkspaceLayout>
  );
}
