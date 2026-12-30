import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './AppRoutes';
import { sanitizeReturnPath } from './utils/safe-return';

function renderRoute(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('CareerFlow public routes', () => {
  it('renders the approved landing page content and navigation at root', () => {
    const markup = renderRoute('/');

    expect(markup).toContain('Skip to main content');
    expect(markup).toContain('Take control of your career.');
    expect(markup).toContain('One opportunity at a time.');
    expect(markup).toContain('In development · workspace features are planned.');
    expect(markup).toContain('href="#features"');
    expect(markup).toContain('href="#how-it-works"');
    expect(markup).toContain('href="#benefits"');
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain('aria-controls="mobile-navigation"');
    expect(markup).toContain('aria-label="Menu"');
    expect(markup).toContain('https://github.com/mohammadasmal492-jpg/careerflow');
  });

  it('renders the labeled static dashboard preview and planned sections', () => {
    const markup = renderRoute('/');

    expect(markup).toContain('Dashboard preview');
    expect(markup).toContain('Illustrative preview · synthetic data');
    expect(markup).toContain('Example Studio');
    expect(markup).toContain('Sample Labs');
    expect(markup).toContain('Demo Analytics');
    expect(markup).toContain('Interview Scheduled');

    expect(markup).toContain('Application tracker');
    expect(markup).toContain('Interview calendar');
    expect(markup).toContain('Skills management');
    expect(markup).toContain('Career goals');
    expect(markup).toContain('Private CVs');
    expect(markup).toContain('In-app reminders');

    expect(markup).toContain('Record an opportunity');
    expect(markup).toContain('Track the progress');
    expect(markup).toContain('Plan the next step');

    expect(markup).toContain('Follow CareerFlow’s progress');
    expect(markup).toContain('View on GitHub');
  });

  it('renders the user registration form with 12-character guidance at /register', () => {
    const markup = renderRoute('/register');

    expect(markup).toContain('Create your account');
    expect(markup).toContain('type="email"');
    expect(markup).toContain('type="password"');
    expect(markup).toContain('autoComplete="new-password"');
    expect(markup).toContain('Use at least 12 characters.');
    expect(markup).toContain('Create account');
  });

  it('renders the sign-in form at /login', () => {
    const markup = renderRoute('/login');

    expect(markup).toContain('Sign in to CareerFlow');
    expect(markup).toContain('type="email"');
    expect(markup).toContain('autoComplete="current-password"');
    expect(markup).toContain('Create an account');
  });

  it('renders password recovery routes at /forgot-password and /reset-password', () => {
    const forgot = renderRoute('/forgot-password');
    expect(forgot).toContain('Reset your password');
    expect(forgot).toContain('15 minutes');

    const reset = renderRoute('/reset-password?token=synthetic-token');
    expect(reset).toContain('Choose a new password');
    expect(reset).toContain('Use at least 12 characters.');
  });

  it('guards /workspace until a session is verified and restricts return paths to in-app routes', () => {
    const workspace = renderRoute('/workspace');
    expect(workspace).toContain('Checking your session');
    expect(workspace).not.toContain('Signed in as');

    const profile = renderRoute('/profile');
    expect(profile).toContain('Checking your session');
    expect(profile).not.toContain('Delete my account');

    const applications = renderRoute('/applications');
    expect(applications).toContain('Checking your session');
    expect(applications).not.toContain('Add application');

    const interviews = renderRoute('/interviews');
    expect(interviews).toContain('Checking your session');
    expect(interviews).not.toContain('Interview calendar');

    const career = renderRoute('/career');
    expect(career).toContain('Checking your session');
    expect(career).not.toContain('Private CV documents');

    const reminders = renderRoute('/reminders');
    expect(reminders).toContain('Checking your session');
    expect(reminders).not.toContain('Application reminders');

    expect(sanitizeReturnPath('/workspace')).toBe('/workspace');
    expect(sanitizeReturnPath('/profile?tab=security')).toBe('/profile?tab=security');
    expect(sanitizeReturnPath('https://evil.example/phish')).toBe('/workspace');
    expect(sanitizeReturnPath('//evil.example/phish')).toBe('/workspace');
    expect(sanitizeReturnPath('/login')).toBe('/workspace');
  });

  it('shows a link home for an unknown route', () => {
    const markup = renderRoute('/unknown');

    expect(markup).toContain('Page not found');
    expect(markup).toContain('href="/"');
  });
});
