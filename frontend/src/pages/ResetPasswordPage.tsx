import { type FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!token.trim()) {
      setErrorMessage('Provide the reset token from your reset link.');
      return;
    }
    if (newPassword.length < PASSWORD_MIN_LENGTH || newPassword.length > PASSWORD_MAX_LENGTH) {
      setErrorMessage(`Use between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/v1/auth/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim(), newPassword }),
      });

      if (response.status === 204 || response.ok) {
        setCompleted(true);
        setNewPassword('');
        setConfirmPassword('');
        return;
      }

      const body = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
      setErrorMessage(body.error?.message ?? 'This password reset link is invalid or has expired.');
    } catch {
      setErrorMessage(
        'Could not reach the CareerFlow server. Check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-heading">Choose a new password</h1>
      <p className="mt-2 text-sm text-secondary">
        Your new password must be at least {PASSWORD_MIN_LENGTH} characters. All existing sessions
        will be signed out.
      </p>

      {completed ? (
        <div
          role="status"
          className="mt-5 rounded-lg border border-success-text/20 bg-success-bg px-4 py-4 text-sm font-medium text-success-text"
        >
          <p>Your password has been updated.</p>
          <p className="mt-2">
            <Link to="/login" className="font-semibold underline underline-offset-4">
              Sign in with your new password
            </Link>
          </p>
        </div>
      ) : (
        <>
          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#991B1B]/20 bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
            >
              <p>{errorMessage}</p>
              <p className="mt-1.5">
                <Link to="/forgot-password" className="font-semibold underline underline-offset-4">
                  Request a new reset link
                </Link>
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {!initialToken && (
              <div>
                <label htmlFor="reset-token" className="block text-sm font-semibold text-heading">
                  Reset token
                </label>
                <input
                  id="reset-token"
                  name="token"
                  type="text"
                  required
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                  className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base text-heading"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-sm font-semibold text-heading"
              >
                New password
              </label>
              <input
                id="reset-new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={PASSWORD_MIN_LENGTH}
                maxLength={PASSWORD_MAX_LENGTH}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                aria-describedby="reset-password-help"
                className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base text-heading"
              />
              <p id="reset-password-help" className="mt-1.5 text-sm text-secondary">
                Use at least {PASSWORD_MIN_LENGTH} characters.
              </p>
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-sm font-semibold text-heading"
              >
                Confirm new password
              </label>
              <input
                id="reset-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base text-heading"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              data-surface="primary"
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-primary px-5 text-[15px] font-semibold text-surface hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Updating password…' : 'Update password'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
