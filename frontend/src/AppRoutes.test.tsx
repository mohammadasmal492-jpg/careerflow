import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './AppRoutes';

function renderRoute(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('frontend foundation routes', () => {
  it('shows the CareerFlow foundation at the root', () => {
    const markup = renderRoute('/');

    expect(markup).toContain('>CareerFlow</h1>');
    expect(markup).toContain('Frontend foundation for the internship');
  });

  it('shows a link home for an unknown route', () => {
    const markup = renderRoute('/unknown');

    expect(markup).toContain('Page not found');
    expect(markup).toContain('href="/"');
  });
});
