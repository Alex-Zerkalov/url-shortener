import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App.jsx';

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('routes', () => {
  it.each([
    ['/', 'URL Shortener'],
    ['/auth/login', 'Sign in'],
    ['/dashboard', 'Your links'],
    ['/dashboard/aB3dE6g', 'Link stats'],
    ['/a/b/c', 'Page not found'],
  ])('%s opens its page', (path, heading) => {
    open(path);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading);
  });
});
