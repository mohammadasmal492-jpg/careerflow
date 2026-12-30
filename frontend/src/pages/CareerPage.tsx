import { Download, FileText, Trash2 } from 'lucide-react';
import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

interface SkillItem {
  id: string;
  name: string;
}

type GoalStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED';

interface GoalItem {
  id: string;
  title: string;
  targetDate: string;
  status: GoalStatus;
}

interface DocumentItem {
  id: string;
  displayName: string;
  mediaType: string;
  sizeBytes: number;
  uploadedAt: string;
}

const GOAL_LABELS: Record<GoalStatus, string> = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export function CareerPage() {
  const { session } = useAuth();
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newSkill, setNewSkill] = useState('');
  const [skillError, setSkillError] = useState<string | null>(null);

  const [goalTitle, setGoalTitle] = useState('');
  const [goalDate, setGoalDate] = useState('');
  const [goalStatus, setGoalStatus] = useState<GoalStatus>('PLANNED');
  const [goalError, setGoalError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [docStatus, setDocStatus] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, gRes, dRes] = await Promise.all([
        fetch('/api/v1/skills', { credentials: 'same-origin' }),
        fetch('/api/v1/goals', { credentials: 'same-origin' }),
        fetch('/api/v1/documents', { credentials: 'same-origin' }),
      ]);
      if (sRes.ok) {
        const body = (await sRes.json()) as { data?: SkillItem[] };
        setSkills(body.data ?? []);
      }
      if (gRes.ok) {
        const body = (await gRes.json()) as { data?: GoalItem[] };
        setGoals(body.data ?? []);
      }
      if (dRes.ok) {
        const body = (await dRes.json()) as { data?: DocumentItem[] };
        setDocuments(body.data ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleAddSkill(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !newSkill.trim()) return;
    setSkillError(null);
    const res = await fetch('/api/v1/skills', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': session.csrfToken,
      },
      body: JSON.stringify({ name: newSkill.trim() }),
    });
    if (res.ok) {
      setNewSkill('');
      await loadAll();
      return;
    }
    const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    setSkillError(body.error?.message ?? 'Could not add skill.');
  }

  async function handleDeleteSkill(skillId: string) {
    if (!session) return;
    await fetch(`/api/v1/skills/${skillId}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'X-CSRF-Token': session.csrfToken },
    });
    await loadAll();
  }

  async function handleAddGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !goalTitle.trim() || !goalDate) return;
    setGoalError(null);
    const res = await fetch('/api/v1/goals', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': session.csrfToken,
      },
      body: JSON.stringify({ title: goalTitle.trim(), targetDate: goalDate, status: goalStatus }),
    });
    if (res.ok) {
      setGoalTitle('');
      setGoalDate('');
      setGoalStatus('PLANNED');
      await loadAll();
      return;
    }
    const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    setGoalError(body.error?.message ?? 'Could not add career goal.');
  }

  async function handleGoalStatusChange(goalId: string, nextStatus: GoalStatus) {
    if (!session) return;
    await fetch(`/api/v1/goals/${goalId}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': session.csrfToken,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadAll();
  }

  async function handleDeleteGoal(goalId: string) {
    if (!session) return;
    await fetch(`/api/v1/goals/${goalId}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'X-CSRF-Token': session.csrfToken },
    });
    await loadAll();
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !session) return;
    setDocStatus(null);
    setDocError(null);

    if (file.size > 5_000_000) {
      setDocError('PDF files must be 5 MB (5,000,000 bytes) or smaller.');
      event.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/v1/documents', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-CSRF-Token': session.csrfToken },
        body: formData,
      });
      if (res.ok) {
        setDocStatus(`Uploaded ${file.name}.`);
        await loadAll();
      } else {
        const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        setDocError(body.error?.message ?? 'Could not upload PDF.');
      }
    } catch {
      setDocError('Could not reach the CareerFlow server.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleDeleteDocument(documentId: string) {
    if (!session) return;
    await fetch(`/api/v1/documents/${documentId}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'X-CSRF-Token': session.csrfToken },
    });
    await loadAll();
  }

  return (
    <WorkspaceLayout>
      <h1 className="text-3xl font-bold tracking-tight text-heading">Career development</h1>
      <p className="mt-1 text-sm text-secondary">
        Organize your skills, career goals, and private CV documents.
      </p>

      {loading ? (
        <p role="status" className="mt-6 text-sm text-secondary">
          Loading career records…
        </p>
      ) : (
        <div className="mt-8 space-y-8">
          <section
            aria-labelledby="skills-heading"
            className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
          >
            <h2 id="skills-heading" className="text-xl font-bold text-heading">
              Skills
            </h2>
            {skillError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-[#FEE2E2] px-4 py-2 text-sm font-medium text-[#991B1B]"
              >
                {skillError}
              </p>
            )}
            <form onSubmit={handleAddSkill} className="mt-4 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="new-skill" className="sr-only">
                Add a skill
              </label>
              <input
                id="new-skill"
                type="text"
                required
                maxLength={120}
                value={newSkill}
                onChange={(event) => setNewSkill(event.target.value)}
                placeholder="e.g. TypeScript, PostgreSQL, React"
                className="min-h-11 flex-1 rounded-lg border border-secondary bg-surface px-3.5 text-sm"
              />
              <button
                type="submit"
                data-surface="primary"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface"
              >
                Add skill
              </button>
            </form>

            {skills.length === 0 ? (
              <p className="mt-4 text-sm text-secondary">No skills added yet.</p>
            ) : (
              <ul className="mt-4 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-heading"
                  >
                    <span>{skill.name}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${skill.name}`}
                      onClick={() => void handleDeleteSkill(skill.id)}
                      className="text-secondary hover:text-[#991B1B]"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="goals-heading"
            className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
          >
            <h2 id="goals-heading" className="text-xl font-bold text-heading">
              Career goals
            </h2>
            {goalError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-[#FEE2E2] px-4 py-2 text-sm font-medium text-[#991B1B]"
              >
                {goalError}
              </p>
            )}
            <form
              onSubmit={handleAddGoal}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto_auto]"
            >
              <div>
                <label htmlFor="goal-title" className="sr-only">
                  Goal title
                </label>
                <input
                  id="goal-title"
                  type="text"
                  required
                  maxLength={120}
                  value={goalTitle}
                  onChange={(event) => setGoalTitle(event.target.value)}
                  placeholder="e.g. Finish portfolio projects"
                  className="min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="goal-date" className="sr-only">
                  Target date
                </label>
                <input
                  id="goal-date"
                  type="date"
                  required
                  value={goalDate}
                  onChange={(event) => setGoalDate(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-secondary bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="goal-status" className="sr-only">
                  Status
                </label>
                <select
                  id="goal-status"
                  value={goalStatus}
                  onChange={(event) => setGoalStatus(event.target.value as GoalStatus)}
                  className="min-h-11 w-full rounded-lg border border-secondary bg-surface px-3 text-sm"
                >
                  {(['PLANNED', 'IN_PROGRESS', 'COMPLETED'] as const).map((s) => (
                    <option key={s} value={s}>
                      {GOAL_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                data-surface="primary"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface"
              >
                Add goal
              </button>
            </form>

            {goals.length === 0 ? (
              <p className="mt-4 text-sm text-secondary">No career goals added yet.</p>
            ) : (
              <ul className="mt-5 divide-y divide-border">
                {goals.map((goal) => (
                  <li
                    key={goal.id}
                    className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-heading">{goal.title}</p>
                      <p className="text-xs text-secondary">Target date: {goal.targetDate}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${goal.title}`}
                        value={goal.status}
                        onChange={(event) =>
                          void handleGoalStatusChange(goal.id, event.target.value as GoalStatus)
                        }
                        className="min-h-11 rounded-lg border border-border bg-background px-3 text-xs font-semibold"
                      >
                        {(['PLANNED', 'IN_PROGRESS', 'COMPLETED'] as const).map((s) => (
                          <option key={s} value={s}>
                            {GOAL_LABELS[s]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label={`Delete ${goal.title}`}
                        onClick={() => void handleDeleteGoal(goal.id)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border text-secondary hover:text-[#991B1B]"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-labelledby="cv-heading"
            className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
          >
            <h2 id="cv-heading" className="text-xl font-bold text-heading">
              Private CV documents
            </h2>
            <p className="mt-1 text-sm text-secondary">PDF only, up to 5 MB per file.</p>

            {docStatus && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-success-bg px-4 py-2 text-sm font-medium text-success-text"
              >
                {docStatus}
              </p>
            )}
            {docError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-[#FEE2E2] px-4 py-2 text-sm font-medium text-[#991B1B]"
              >
                {docError}
              </p>
            )}

            <div className="mt-4">
              <label
                htmlFor="cv-upload"
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
              >
                <FileText size={16} aria-hidden="true" />
                <span>{uploading ? 'Uploading PDF…' : 'Upload PDF CV'}</span>
              </label>
              <input
                id="cv-upload"
                type="file"
                accept="application/pdf,.pdf"
                disabled={uploading}
                onChange={(event) => void handleFileUpload(event)}
                className="sr-only"
              />
            </div>

            {documents.length === 0 ? (
              <p className="mt-4 text-sm text-secondary">No private CVs uploaded yet.</p>
            ) : (
              <ul className="mt-5 divide-y divide-border">
                {documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-heading">{doc.displayName}</p>
                      <p className="text-xs text-secondary">
                        {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB · Uploaded{' '}
                        {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`/api/v1/documents/${doc.id}/content`}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-sm font-semibold text-heading hover:text-primary"
                      >
                        <Download size={15} aria-hidden="true" />
                        <span>Download</span>
                      </a>
                      <button
                        type="button"
                        aria-label={`Delete ${doc.displayName}`}
                        onClick={() => void handleDeleteDocument(doc.id)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border text-secondary hover:text-[#991B1B]"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </WorkspaceLayout>
  );
}
