import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAuth } from './store/auth.js';
import { mockApi, openApp } from './test-utils.jsx';

const heading = () => screen.findByRole('heading', { level: 1 });

describe('routes', () => {
  it.each([
    ['a guest goes from the dashboard to sign in', '/dashboard', false, 'Sign in'],
    ['a guest goes from the stats page to sign in', '/dashboard/aB3dE6g', false, 'Sign in'],
    ['a user goes from sign in to the dashboard', '/auth/login', true, 'Your links'],
    ['an unknown address shows the 404 page', '/a/b/c', false, 'Page not found'],
  ])('%s', async (_name, path, signedIn, title) => {
    mockApi({ 'GET /links?status=all&page=1': [200, { links: [], total: 0, page: 1, pages: 0 }] });
    openApp(path, { signedIn });
    expect(await heading()).toHaveTextContent(title);
  });

  it('forgets the saved user when the session is no longer valid', async () => {
    mockApi({ 'GET /users/me': [401, { error: { code: 'UNAUTHORIZED', message: 'Sign in' } }] });
    openApp('/dashboard', { signedIn: true });

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible();
    await waitFor(() => expect(useAuth.getState().user).toBeNull());
    expect(await screen.findByText('Your session has ended. Sign in again')).toBeVisible();
    expect(localStorage.getItem('url-shortener')).toBeNull();
  });
});
