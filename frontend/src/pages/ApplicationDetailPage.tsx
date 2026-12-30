import { ArrowLeft, ExternalLink } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';
import {
  APPLICATION_STAGES,
  type ApplicationRecord,
  type ApplicationStage,
  STAGE_BADGE_CLASSES,
  STAGE_LABELS,
  type StageEventRecord,
} from '../utils/application-stages';

export function ApplicationDetailPage() {
  const { applicationId } = useParams();
  const { session } = useAuth();
  const navigate = useNavigate();

  const [record, setRecord] = useState<ApplicationRecord | null>(null);
  const [history, setHistory] = useState<StageEventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [nextStage, setNextStage] = useState<ApplicationStage>('APPLIED');
  const [stageAppliedDate, setStageAppliedDate] = useState('');
  const [stageStatus, setStageStatus] = useState<string | null>(null);
  const [stageError, setStageError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [editCompany, setEditCompany] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [interviewDateTime, setInterviewDateTime] = useState('');
  const [interviewNotes, setInterviewNotes] = useState('');
  const [interviewStatus, setInterviewStatus] = useState<string | null>(null);
  const [interviewError, setInterviewError] = useState<string | null>(null);

  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderDueDate, setReminderDueDate] = useState('');
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!applicationId) return;
    setLoading(true);
    setNotFound(false);
    try {
      const [detailRes, historyRes] = await Promise.all([
        fetch(`/api/v1/applications/${applicationId}`, { credentials: 'same-origin' }),
        fetch(`/api/v1/applications/${applicationId}/history`, { credentials: 'same-origin' }),
      ]);

      if (!detailRes.ok) {
        setNotFound(true);
        return;
      }

      const detailBody = (await detailRes.json()) as { data?: ApplicationRecord };
      const historyBody = historyRes.ok
        ? ((await historyRes.json()) as { data?: StageEventRecord[] })
        : { data: [] };

      if (!detailBody.data) {
        setNotFound(true);
        return;
      }

      const app = detailBody.data;
      setRecord(app);
      setHistory(historyBody.data ?? []);
      setNextStage(app.stage);
      setStageAppliedDate(app.appliedDate ?? '');
      setEditCompany(app.company);
      setEditRole(app.role);
      setEditDate(app.appliedDate ?? '');
      setEditUrl(app.opportunityUrl ?? '');
      setEditNotes(app.notes ?? '');
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  async function handleStageUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !record) return;
    setStageStatus(null);
    setStageError(null);

    try {
      const payload: { stage: ApplicationStage; appliedDate?: string } = { stage: nextStage };
      if (stageAppliedDate && stageAppliedDate !== record.appliedDate) {
        payload.appliedDate = stageAppliedDate;
      }

      const res = await fetch(`/api/v1/applications/${record.id}/stage`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStageStatus('Application stage updated.');
        await loadDetail();
        return;
      }

      const body = (await res.json().catch(() => ({}))) as {
        error?: { message?: string; fields?: { message: string }[] };
      };
      setStageError(
        body.error?.fields?.[0]?.message ?? body.error?.message ?? 'Could not update stage.',
      );
    } catch {
      setStageError('Could not reach the CareerFlow server.');
    }
  }

  async function handleEditSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !record) return;
    setEditError(null);

    try {
      const res = await fetch(`/api/v1/applications/${record.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({
          company: editCompany.trim(),
          role: editRole.trim(),
          appliedDate: editDate || null,
          opportunityUrl: editUrl.trim() || null,
          notes: editNotes.trim() || null,
        }),
      });

      if (res.ok) {
        setEditing(false);
        await loadDetail();
        return;
      }

      const body = (await res.json().catch(() => ({}))) as {
        error?: { message?: string; fields?: { message: string }[] };
      };
      setEditError(
        body.error?.fields?.[0]?.message ?? body.error?.message ?? 'Could not save changes.',
      );
    } catch {
      setEditError('Could not reach the CareerFlow server.');
    }
  }

  async function handleScheduleInterview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !record || !interviewDateTime) return;
    setInterviewStatus(null);
    setInterviewError(null);
    try {
      const res = await fetch(`/api/v1/applications/${record.id}/interviews`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({
          scheduledAt: new Date(interviewDateTime).toISOString(),
          notes: interviewNotes.trim() || null,
        }),
      });
      if (res.ok) {
        setInterviewDateTime('');
        setInterviewNotes('');
        setInterviewStatus('Interview scheduled. View it in the Interview calendar.');
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      setInterviewError(body.error?.message ?? 'Could not schedule interview.');
    } catch {
      setInterviewError('Could not reach the CareerFlow server.');
    }
  }

  async function handleAddReminder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !record || !reminderMessage.trim() || !reminderDueDate) return;
    setReminderStatus(null);
    setReminderError(null);
    try {
      const res = await fetch(`/api/v1/applications/${record.id}/notifications`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({
          message: reminderMessage.trim(),
          dueDate: reminderDueDate,
        }),
      });
      if (res.ok) {
        setReminderMessage('');
        setReminderDueDate('');
        setReminderStatus('Reminder added. View it in Reminders.');
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      setReminderError(body.error?.message ?? 'Could not add reminder.');
    } catch {
      setReminderError('Could not reach the CareerFlow server.');
    }
  }

  async function handleDelete() {
    if (!session || !record) return;
    setDeleteError(null);
    try {
      const res = await fetch(`/api/v1/applications/${record.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'X-CSRF-Token': session.csrfToken },
      });
      if (res.status === 204 || res.ok) {
        void navigate('/applications', { replace: true });
        return;
      }
      setDeleteError('Could not delete this application.');
    } catch {
      setDeleteError('Could not reach the CareerFlow server.');
    }
  }

  return (
    <WorkspaceLayout>
      <Link
        to="/applications"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to applications</span>
      </Link>

      {loading ? (
        <p role="status" className="mt-6 text-sm text-secondary">
          Loading application…
        </p>
      ) : notFound || !record ? (
        <div className="mt-6 rounded-xl border border-border bg-surface p-8">
          <h1 className="text-2xl font-bold text-heading">Application unavailable</h1>
          <p className="mt-2 text-sm text-secondary">
            This application could not be found or is not accessible from your account.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-heading">{record.role}</h1>
                <p className="mt-1 text-base font-medium text-secondary">{record.company}</p>
              </div>
              <span
                className={`inline-flex items-center rounded-md px-3 py-1 text-sm font-semibold ${STAGE_BADGE_CLASSES[record.stage]}`}
              >
                {STAGE_LABELS[record.stage]}
              </span>
            </div>

            {!editing ? (
              <div className="mt-6 space-y-3 text-sm">
                <p>
                  <span className="font-semibold text-heading">Applied date: </span>
                  <span className="text-secondary">{record.appliedDate ?? 'Not yet applied'}</span>
                </p>
                {record.opportunityUrl && (
                  <p>
                    <span className="font-semibold text-heading">Opportunity link: </span>
                    <a
                      href={record.opportunityUrl}
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4"
                    >
                      <span>{record.opportunityUrl}</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  </p>
                )}
                {record.notes && (
                  <div>
                    <p className="font-semibold text-heading">Notes</p>
                    <p className="mt-1 whitespace-pre-wrap text-secondary">{record.notes}</p>
                  </div>
                )}

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
                  >
                    Edit details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEditSave} className="mt-6 space-y-4">
                {editError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
                  >
                    {editError}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-company" className="block text-sm font-semibold">
                      Company
                    </label>
                    <input
                      id="edit-company"
                      type="text"
                      required
                      value={editCompany}
                      onChange={(event) => setEditCompany(event.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-role" className="block text-sm font-semibold">
                      Role
                    </label>
                    <input
                      id="edit-role"
                      type="text"
                      required
                      value={editRole}
                      onChange={(event) => setEditRole(event.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="edit-date" className="block text-sm font-semibold">
                      Applied date
                    </label>
                    <input
                      id="edit-date"
                      type="date"
                      value={editDate}
                      onChange={(event) => setEditDate(event.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-url" className="block text-sm font-semibold">
                      Opportunity URL
                    </label>
                    <input
                      id="edit-url"
                      type="url"
                      value={editUrl}
                      onChange={(event) => setEditUrl(event.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="edit-notes" className="block text-sm font-semibold">
                    Notes
                  </label>
                  <textarea
                    id="edit-notes"
                    rows={3}
                    value={editNotes}
                    onChange={(event) => setEditNotes(event.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-secondary bg-surface p-3.5 text-base"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    data-surface="primary"
                    className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface"
                  >
                    Save changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <h2 className="text-lg font-bold text-heading">Update recruiting stage</h2>
            {stageStatus && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
              >
                {stageStatus}
              </p>
            )}
            {stageError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
              >
                {stageError}
              </p>
            )}

            <form
              onSubmit={handleStageUpdate}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <label htmlFor="stage-select" className="block text-sm font-semibold">
                  New stage
                </label>
                <select
                  id="stage-select"
                  value={nextStage}
                  onChange={(event) => setNextStage(event.target.value as ApplicationStage)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm"
                >
                  {APPLICATION_STAGES.map((item) => (
                    <option key={item} value={item}>
                      {STAGE_LABELS[item]}
                    </option>
                  ))}
                </select>
              </div>

              {nextStage !== 'SAVED' && !record.appliedDate && (
                <div className="flex-1">
                  <label htmlFor="stage-applied-date" className="block text-sm font-semibold">
                    Applied date (required)
                  </label>
                  <input
                    id="stage-applied-date"
                    type="date"
                    required
                    value={stageAppliedDate}
                    onChange={(event) => setStageAppliedDate(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                data-surface="primary"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface hover:bg-primary-hover"
              >
                Update stage
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-heading">Schedule an interview</h2>
              <Link
                to="/interviews"
                className="text-sm font-semibold text-primary underline underline-offset-4"
              >
                Open calendar
              </Link>
            </div>
            {interviewStatus && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
              >
                {interviewStatus}
              </p>
            )}
            {interviewError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
              >
                {interviewError}
              </p>
            )}
            <form
              onSubmit={handleScheduleInterview}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <label htmlFor="interview-datetime" className="block text-sm font-semibold">
                  Date &amp; time
                </label>
                <input
                  id="interview-datetime"
                  type="datetime-local"
                  required
                  value={interviewDateTime}
                  onChange={(event) => setInterviewDateTime(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm"
                />
              </div>
              <div className="flex-1">
                <label htmlFor="interview-notes" className="block text-sm font-semibold">
                  Notes (optional)
                </label>
                <input
                  id="interview-notes"
                  type="text"
                  value={interviewNotes}
                  onChange={(event) => setInterviewNotes(event.target.value)}
                  placeholder="Technical round / Zoom link"
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm"
                />
              </div>
              <button
                type="submit"
                data-surface="primary"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface hover:bg-primary-hover"
              >
                Schedule
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-heading">Add follow-up reminder</h2>
              <Link
                to="/reminders"
                className="text-sm font-semibold text-primary underline underline-offset-4"
              >
                Open reminders
              </Link>
            </div>
            {reminderStatus && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
              >
                {reminderStatus}
              </p>
            )}
            {reminderError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
              >
                {reminderError}
              </p>
            )}
            <form
              onSubmit={handleAddReminder}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <label htmlFor="reminder-message" className="block text-sm font-semibold">
                  Reminder message
                </label>
                <input
                  id="reminder-message"
                  type="text"
                  required
                  value={reminderMessage}
                  onChange={(event) => setReminderMessage(event.target.value)}
                  placeholder="Follow up with recruiter"
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reminder-date" className="block text-sm font-semibold">
                  Due date
                </label>
                <input
                  id="reminder-date"
                  type="date"
                  required
                  value={reminderDueDate}
                  onChange={(event) => setReminderDueDate(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm"
                />
              </div>
              <button
                type="submit"
                data-surface="primary"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface hover:bg-primary-hover"
              >
                Add reminder
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <h2 className="text-lg font-bold text-heading">Stage history</h2>
            <ol className="mt-4 space-y-3">
              {history.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-4 py-3 text-sm"
                >
                  <span className="font-semibold text-heading">
                    {event.fromStage
                      ? `${STAGE_LABELS[event.fromStage]} → ${STAGE_LABELS[event.toStage]}`
                      : `Created as ${STAGE_LABELS[event.toStage]}`}
                  </span>
                  <time dateTime={event.changedAt} className="text-xs text-secondary">
                    {new Date(event.changedAt).toLocaleString()}
                  </time>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border border-[#991B1B]/30 bg-surface p-6">
            <h2 className="text-lg font-bold text-[#991B1B]">Delete application</h2>
            <p className="mt-1 text-sm text-secondary">
              Remove this application and its stage history from your tracker.
            </p>
            {deleteError && (
              <p role="alert" className="mt-3 text-sm font-medium text-[#991B1B]">
                {deleteError}
              </p>
            )}
            <div className="mt-4 flex items-center gap-3">
              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex min-h-11 items-center rounded-lg border border-[#991B1B] px-4 text-sm font-semibold text-[#991B1B]"
                >
                  Delete application
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void handleDelete()}
                    className="inline-flex min-h-11 items-center rounded-lg bg-[#991B1B] px-4 text-sm font-semibold text-surface"
                  >
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </WorkspaceLayout>
  );
}
