import { LogOut } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

interface UserProfile {
  id: string;
  name: string | null;
  email: string;
  university: string | null;
  degree: string | null;
  careerInterests: string | null;
  timeZone: string;
}

const COMMON_TIME_ZONES = [
  'Asia/Colombo',
  'UTC',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
];

export function ProfilePage() {
  const { session, setSession, refreshSession, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [degree, setDegree] = useState('');
  const [careerInterests, setCareerInterests] = useState('');
  const [timeZone, setTimeZone] = useState('Asia/Colombo');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [newEmail, setNewEmail] = useState('');
  const [emailToken, setEmailToken] = useState('');
  const [emailStatus, setEmailStatus] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  const [deletePassword, setDeletePassword] = useState('');
  const [confirmDeletion, setConfirmDeletion] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch('/api/v1/profile', { credentials: 'same-origin' });
        if (!res.ok) {
          if (active) setLoadError('Could not load your profile.');
          return;
        }
        const body = (await res.json()) as { data?: UserProfile };
        if (active && body.data) {
          setProfile(body.data);
          setName(body.data.name ?? '');
          setUniversity(body.data.university ?? '');
          setDegree(body.data.degree ?? '');
          setCareerInterests(body.data.careerInterests ?? '');
          setTimeZone(body.data.timeZone);
        }
      } catch {
        if (active) setLoadError('Could not reach the CareerFlow server.');
      } finally {
        if (active) setLoadingProfile(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setProfileStatus(null);
    setProfileError(null);
    setSavingProfile(true);
    try {
      const res = await fetch('/api/v1/profile', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({
          name: name.trim() || null,
          university: university.trim() || null,
          degree: degree.trim() || null,
          careerInterests: careerInterests.trim() || null,
          timeZone,
        }),
      });
      if (res.ok) {
        const body = (await res.json()) as { data?: UserProfile };
        if (body.data) setProfile(body.data);
        setProfileStatus('Profile saved.');
        void refreshSession();
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      setProfileError(body.error?.message ?? 'Could not save profile changes.');
    } catch {
      setProfileError('Could not reach the CareerFlow server.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleRequestEmailChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setEmailStatus(null);
    setEmailError(null);
    try {
      const res = await fetch('/api/v1/profile/email-change/requests', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({ newEmail: newEmail.trim() }),
      });
      if (res.ok) {
        const body = (await res.json()) as { data?: { message?: string } };
        setEmailStatus(body.data?.message ?? 'Verification instructions have been sent.');
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      setEmailError(body.error?.message ?? 'Could not request email change.');
    } catch {
      setEmailError('Could not reach the CareerFlow server.');
    }
  }

  async function handleConfirmEmailChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setEmailStatus(null);
    setEmailError(null);
    try {
      const res = await fetch('/api/v1/profile/email-change/confirm', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({ token: emailToken.trim() }),
      });
      if (res.ok) {
        const body = (await res.json()) as { data?: UserProfile };
        if (body.data) setProfile(body.data);
        setEmailToken('');
        setNewEmail('');
        setEmailStatus('Your email address has been updated.');
        void refreshSession();
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      setEmailError(body.error?.message ?? 'Could not verify the new email address.');
    } catch {
      setEmailError('Could not reach the CareerFlow server.');
    }
  }

  async function handleDeleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setDeleteError(null);

    if (!confirmDeletion) {
      setDeleteError('Confirm that you want to permanently delete your account.');
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch('/api/v1/profile/deletion', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': session.csrfToken,
        },
        body: JSON.stringify({
          currentPassword: deletePassword,
          confirmDeletion: true,
        }),
      });
      if (res.status === 204 || res.ok) {
        setSession(null);
        void navigate('/', { replace: true });
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      setDeleteError(body.error?.message ?? 'Could not delete your account.');
    } catch {
      setDeleteError('Could not reach the CareerFlow server.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleLogout() {
    await logout();
    void navigate('/', { replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-heading">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          <div className="flex items-center gap-6">
            <Link
              to="/workspace"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight text-heading"
            >
              <BrandMark size={32} />
              <span>CareerFlow</span>
            </Link>
            <nav
              aria-label="Workspace"
              className="flex flex-wrap items-center gap-4 text-sm font-semibold"
            >
              <Link to="/workspace" className="text-secondary hover:text-primary">
                Dashboard
              </Link>
              <Link to="/applications" className="text-secondary hover:text-primary">
                Applications
              </Link>
              <Link to="/interviews" className="text-secondary hover:text-primary">
                Interviews
              </Link>
              <Link to="/career" className="text-secondary hover:text-primary">
                Career
              </Link>
              <Link to="/reminders" className="text-secondary hover:text-primary">
                Reminders
              </Link>
              <Link to="/profile" aria-current="page" className="text-primary">
                Profile
              </Link>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-heading">Profile &amp; settings</h1>
          <p className="mt-2 text-sm text-secondary">
            Manage your student profile, verified email address, and account settings.
          </p>
        </div>

        {loadingProfile ? (
          <p role="status" className="text-sm text-secondary">
            Loading profile…
          </p>
        ) : loadError ? (
          <p role="alert" className="text-sm font-medium text-[#991B1B]">
            {loadError}
          </p>
        ) : (
          <>
            <section
              aria-labelledby="profile-details-heading"
              className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <h2 id="profile-details-heading" className="text-xl font-bold text-heading">
                Personal &amp; academic details
              </h2>

              {profileStatus && (
                <p
                  role="status"
                  className="mt-4 rounded-lg bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
                >
                  {profileStatus}
                </p>
              )}
              {profileError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
                >
                  {profileError}
                </p>
              )}

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="profile-name" className="block text-sm font-semibold">
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    maxLength={120}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-university" className="block text-sm font-semibold">
                      University
                    </label>
                    <input
                      id="profile-university"
                      type="text"
                      maxLength={120}
                      value={university}
                      onChange={(event) => setUniversity(event.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-degree" className="block text-sm font-semibold">
                      Degree
                    </label>
                    <input
                      id="profile-degree"
                      type="text"
                      maxLength={120}
                      value={degree}
                      onChange={(event) => setDegree(event.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="profile-interests" className="block text-sm font-semibold">
                    Career interests
                  </label>
                  <textarea
                    id="profile-interests"
                    rows={3}
                    maxLength={2000}
                    value={careerInterests}
                    onChange={(event) => setCareerInterests(event.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-secondary bg-surface p-3.5 text-base"
                  />
                </div>

                <div>
                  <label htmlFor="profile-timezone" className="block text-sm font-semibold">
                    Time zone
                  </label>
                  <select
                    id="profile-timezone"
                    value={timeZone}
                    onChange={(event) => setTimeZone(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                  >
                    {COMMON_TIME_ZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  data-surface="primary"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-surface hover:bg-primary-hover disabled:opacity-60"
                >
                  {savingProfile ? 'Saving…' : 'Save profile'}
                </button>
              </form>
            </section>

            <section
              aria-labelledby="email-change-heading"
              className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <h2 id="email-change-heading" className="text-xl font-bold text-heading">
                Email address
              </h2>
              <p className="mt-1.5 text-sm text-secondary">
                Current email: <strong className="text-heading">{profile?.email}</strong>. Your
                current email stays active until the new address is verified.
              </p>

              {emailStatus && (
                <p
                  role="status"
                  className="mt-4 rounded-lg bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
                >
                  {emailStatus}
                </p>
              )}
              {emailError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
                >
                  {emailError}
                </p>
              )}

              <form
                onSubmit={handleRequestEmailChange}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="new-email" className="sr-only">
                  New email address
                </label>
                <input
                  id="new-email"
                  type="email"
                  required
                  placeholder="new-email@university.edu"
                  value={newEmail}
                  onChange={(event) => setNewEmail(event.target.value)}
                  className="min-h-11 flex-1 rounded-lg border border-secondary bg-surface px-3.5 text-base"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-heading hover:border-secondary hover:text-primary"
                >
                  Send verification
                </button>
              </form>

              <form
                onSubmit={handleConfirmEmailChange}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="email-token" className="sr-only">
                  Verification token
                </label>
                <input
                  id="email-token"
                  type="text"
                  required
                  placeholder="Paste verification token"
                  value={emailToken}
                  onChange={(event) => setEmailToken(event.target.value)}
                  className="min-h-11 flex-1 rounded-lg border border-secondary bg-surface px-3.5 text-base"
                />
                <button
                  type="submit"
                  data-surface="primary"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface hover:bg-primary-hover"
                >
                  Verify new email
                </button>
              </form>
            </section>

            <section
              aria-labelledby="delete-account-heading"
              className="rounded-xl border border-[#991B1B]/30 bg-surface p-6"
            >
              <h2 id="delete-account-heading" className="text-xl font-bold text-[#991B1B]">
                Delete account
              </h2>
              <p className="mt-1.5 text-sm text-secondary">
                Permanently delete your account, active sessions, and all career records. This
                action cannot be undone.
              </p>

              {deleteError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-medium text-[#991B1B]"
                >
                  {deleteError}
                </p>
              )}

              <form onSubmit={handleDeleteAccount} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="delete-password" className="block text-sm font-semibold">
                    Current password
                  </label>
                  <input
                    id="delete-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={deletePassword}
                    onChange={(event) => setDeletePassword(event.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-sm text-heading">
                  <input
                    type="checkbox"
                    checked={confirmDeletion}
                    onChange={(event) => setConfirmDeletion(event.target.checked)}
                    className="mt-1 h-4 w-4"
                  />
                  <span>
                    I understand this permanently deletes my account and all career records.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={deleting}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#991B1B] px-5 text-sm font-semibold text-surface hover:bg-[#7F1D1D] disabled:opacity-60"
                >
                  {deleting ? 'Deleting account…' : 'Delete my account'}
                </button>
              </form>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
