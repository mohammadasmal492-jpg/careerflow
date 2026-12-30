import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setConfirmation(null);

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/v1/auth/password-reset/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });

      if (response.ok) {
        const body = (await response.json()) as { data?: { message?: string } };
        setConfirmation(
          body.data?.message ??
            'If an account matches that email, password reset instructions have been sent.',
        );
        return;
      }

      const body = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
      setErrorMessage(body.error?.message ?? 'Could not process your request. Please try again.');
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
      <h1 className="text-2xl font-bold tracking-tight text-heading">Reset your password</h1>
      <p className="mt-2 text-sm text-secondary">
        Enter your account email. Reset links are single-use and expire after 15 minutes.
      </p>

      {confirmation && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-success-text/20 bg-success-bg px-4 py-3 text-sm font-medium text-success-text"
        >
          {confirmation}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[#991B1B]/20 bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="forgot-email" className="block text-sm font-semibold text-heading">
            Email address
          </label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base text-heading placeholder:text-secondary"
            placeholder="you@university.edu"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          data-surface="primary"
          className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-primary px-5 text-[15px] font-semibold text-surface hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Sending instructions…' : 'Send reset instructions'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-secondary">
        <Link to="/login" className="font-semibold text-primary underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
