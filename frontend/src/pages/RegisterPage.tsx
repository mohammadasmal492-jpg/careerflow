import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';

interface ApiFieldError {
  path: string;
  message: string;
}

interface RegisterErrorPayload {
  error?: {
    code?: string;
    message?: string;
    fields?: ApiFieldError[];
  };
}

interface RegisterSuccessPayload {
  data?: {
    id: string;
    email: string;
    message: string;
  };
}

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_LENGTH = 128;

export function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    const nextErrors: { email?: string; password?: string } = {};
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.length < PASSWORD_MIN_LENGTH) {
      nextErrors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    } else if (password.length > PASSWORD_MAX_LENGTH) {
      nextErrors.password = `Use no more than ${PASSWORD_MAX_LENGTH} characters.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setFormError('Check the highlighted fields.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (response.ok) {
        const body = (await response.json()) as RegisterSuccessPayload;
        setSuccessMessage(body.data?.message ?? 'Account created. You can now sign in.');
        setPassword('');
        return;
      }

      const body = (await response.json().catch(() => ({}))) as RegisterErrorPayload;
      if (body.error?.fields) {
        const mapped: { email?: string; password?: string } = {};
        for (const item of body.error.fields) {
          if (item.path === 'email') mapped.email = item.message;
          if (item.path === 'password') mapped.password = item.message;
        }
        setFieldErrors(mapped);
      }
      setFormError(body.error?.message ?? 'Registration could not be completed. Please try again.');
    } catch {
      setFormError('Could not reach the CareerFlow server. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-heading">Create your account</h1>
      <p className="mt-2 text-sm text-secondary">
        Start organizing your internship applications and career goals in a private workspace.
      </p>

      {successMessage && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-success-text/20 bg-success-bg px-4 py-3 text-sm font-medium text-success-text"
        >
          {successMessage}
        </div>
      )}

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
          <label htmlFor="register-email" className="block text-sm font-semibold text-heading">
            Email address
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
            className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base text-heading placeholder:text-secondary"
            placeholder="you@university.edu"
          />
          {fieldErrors.email && (
            <p id="register-email-error" className="mt-1.5 text-sm font-medium text-[#991B1B]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-password" className="block text-sm font-semibold text-heading">
            Password
          </label>
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={
              fieldErrors.password
                ? 'register-password-help register-password-error'
                : 'register-password-help'
            }
            className="mt-1.5 block min-h-11 w-full rounded-lg border border-secondary bg-surface px-3.5 text-base text-heading"
          />
          <p id="register-password-help" className="mt-1.5 text-sm text-secondary">
            Use at least {PASSWORD_MIN_LENGTH} characters.
          </p>
          {fieldErrors.password && (
            <p id="register-password-error" className="mt-1 text-sm font-medium text-[#991B1B]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          data-surface="primary"
          className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-primary px-5 text-[15px] font-semibold text-surface hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-secondary">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
