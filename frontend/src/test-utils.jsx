import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { App } from './App.jsx';
import { Toaster } from './components/Toaster.jsx';
import { createQueryClient } from './lib/queryClient.js';
import { useAuth } from './store/auth.js';

export const user = { id: '1', username: 'olena', createdAt: '2026-12-01T10:00:00.000Z' };

/** Відкриває сайт на потрібній сторінці, для signedIn – з користувачем у системі. */
export function openApp(path, { signedIn = false } = {}) {
  useAuth.setState({ user: signedIn ? user : null, exitPath: '/auth/login' });

  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
        <Toaster />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

/**
 * Підміняє сервер. Ключ – "МЕТОД шлях" без /api/v1, значення – [статус, тіло]
 * або функція від тіла запиту. Невідомий запит без сесії отримує 401.
 */
export function mockApi(routes) {
  const handler = vi.fn(async (url, { method, body }) => {
    const key = `${method} ${url.replace('/api/v1', '')}`;
    const route = routes[key] ?? (key === 'GET /users/me' ? [200, user] : [404, {}]);
    const [status, data] = typeof route === 'function' ? route(body && JSON.parse(body)) : route;
    return new Response(status === 204 ? null : JSON.stringify(data), { status });
  });

  vi.stubGlobal('fetch', handler);
  return handler;
}

export const makeLink = (code, overrides = {}) => ({
  code,
  shortUrl: `https://short.example/${code}`,
  originalUrl: `https://example.com/${code}`,
  createdAt: '2026-12-01T10:00:00.000Z',
  expiresAt: '2027-12-01T10:00:00.000Z',
  clicks: 1250,
  isActive: true,
  ...overrides,
});
