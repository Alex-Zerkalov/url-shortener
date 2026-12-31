import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mockApi, openApp } from '../test-utils.jsx';

const emptyList = [200, { links: [], total: 0, page: 1, pages: 0 }];
const urlField = () => screen.getByLabelText('Long URL');
const shorten = () => userEvent.click(screen.getByRole('button', { name: 'Shorten' }));

describe('new link form', () => {
  it.each([
    ['', 'Paste a URL'],
    ['example.com', 'Enter a full URL that starts with http:// or https://'],
    ['javascript:alert(1)', 'Enter a full URL that starts with http:// or https://'],
  ])('does not send "%s"', async (value, message) => {
    const create = vi.fn(() => [201, {}]);
    mockApi({ 'POST /links': create, 'GET /links?status=all&page=1': emptyList });
    openApp('/dashboard', { signedIn: true });
    if (value) await userEvent.type(urlField(), value);
    await shorten();

    expect(await screen.findByText(message)).toBeVisible();
    expect(create).not.toHaveBeenCalled();
  });

  it('sends the address with a lifetime and clears the field', async () => {
    const create = vi.fn(() => [201, { code: 'aB3dE6g' }]);
    mockApi({ 'POST /links': create, 'GET /links?status=all&page=1': emptyList });
    openApp('/dashboard', { signedIn: true });
    await userEvent.type(urlField(), ' https://example.com/long ');
    await shorten();

    expect(await screen.findByText('Your short link is ready')).toBeVisible();
    expect(create).toHaveBeenCalledWith({ url: 'https://example.com/long', expiresInDays: 30 });
    await waitFor(() => expect(urlField()).toHaveValue(''));
  });

  it('creates one link on a double click', async () => {
    const create = vi.fn(() => [201, { code: 'aB3dE6g' }]);
    mockApi({ 'POST /links': create, 'GET /links?status=all&page=1': emptyList });
    openApp('/dashboard', { signedIn: true });
    await userEvent.type(urlField(), 'https://example.com/long');
    await userEvent.dblClick(screen.getByRole('button', { name: 'Shorten' }));

    await waitFor(() => expect(urlField()).toHaveValue(''));
    expect(create).toHaveBeenCalledOnce();
  });

  it('shows the server error under the field', async () => {
    const message = 'This address is not allowed';
    const error = {
      code: 'VALIDATION_ERROR',
      message: 'Check the data',
      details: { url: [message] },
    };
    mockApi({ 'POST /links': [400, { error }], 'GET /links?status=all&page=1': emptyList });
    openApp('/dashboard', { signedIn: true });
    await userEvent.type(urlField(), 'https://example.com/long');
    await shorten();

    expect(await screen.findByText(message)).toBeVisible();
    expect(urlField()).toHaveValue('https://example.com/long');
  });
});

describe('log out', () => {
  it('clears the saved user and opens the landing page', async () => {
    mockApi({ 'POST /auth/logout': [204], 'GET /links?status=all&page=1': emptyList });
    openApp('/dashboard', { signedIn: true });
    expect(screen.getByText('olena')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(screen.queryByText('olena')).not.toBeInTheDocument());
    expect(localStorage.getItem('url-shortener')).toBeNull();
  });
});
