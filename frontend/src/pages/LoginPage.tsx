import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { type SessionData, useAuth } from '../context/AuthContext';
import { sanitizeReturnPath } from '../utils/safe-return';

interface LoginErrorPayload {
  error?: {
    message?: string;
    fields?: { path: string; message: string }[];
  };
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setFormError('Enter your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (response.ok) {
        const body = (await response.json()) as { data?: SessionData };
        if (body.data) {
          setSession(body.data);
          const destination = sanitizeReturnPath(searchParams.get('returnTo'));
          void navigate(destination, { replace: true });
          return;
        }
      }

      const body = (await response.json().catch(() => ({}))) as LoginErrorPayload;
      setFormError(body.error?.message ?? 'Invalid email or password.');
    } catch {
      setFormError('Could not reach the CareerFlow server. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-heading">Sign in to CareerFlow</h1>
      <p className="mt-2 text-sm text-secondary">
        Access your private internship tracker and career workspace.
      </p>

      {formError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[#991B1B]/20 bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="login-email" className="block text-sm font-semibold text-heading">
            Email address
          </label>
          <input
            id="login-email"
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

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="login-password" className="block text-sm font-semibold text-heading">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-primary underline underline-offset-4"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base text-heading"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          data-surface="primary"
          className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-primary px-5 text-[15px] font-semibold text-surface hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-secondary">
        New to CareerFlow?{' '}
        <Link to="/register" className="font-semibold text-primary underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </div>
  );
}
