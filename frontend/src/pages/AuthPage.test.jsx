import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mockApi, openApp, user } from '../test-utils.jsx';

const type = (label, text) => userEvent.type(screen.getByLabelText(label), text);
const submit = (name) => userEvent.click(screen.getByRole('button', { name }));

describe('registration', () => {
  it('shows an error under every empty field and sends nothing', async () => {
    const api = mockApi({});
    openApp('/auth/register');
    await submit('Sign up');

    expect(await screen.findByText('Enter a username')).toBeVisible();
    expect(screen.getByText('Enter a password')).toBeVisible();
    expect(screen.getByText('Repeat the password')).toBeVisible();
    expect(api).not.toHaveBeenCalled();
  });

  it('notices different passwords', async () => {
    mockApi({});
    openApp('/auth/register');
    await type('Password', 'Secret123');
    await type('Repeat password', 'Secret124');
    await submit('Sign up');

    expect(await screen.findByText('The passwords are different')).toBeVisible();
  });

  it('leads to sign in with the username filled in', async () => {
    mockApi({ 'POST /auth/register': [201, user] });
    openApp('/auth/register');
    await type('Username', 'olena');
    await type('Password', 'Secret123');
    await type('Repeat password', 'Secret123');
    await submit('Sign up');

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toHaveValue('olena');
    expect(await screen.findByText('Account created. Now sign in')).toBeVisible();
  });

  it('shows that the username is taken', async () => {
    const message = 'Username is taken';
    mockApi({ 'POST /auth/register': [409, { error: { code: 'CONFLICT', message } }] });
    openApp('/auth/register');
    await type('Username', 'olena');
    await type('Password', 'Secret123');
    await type('Repeat password', 'Secret123');
    await submit('Sign up');

    await waitFor(() =>
      expect(screen.getByLabelText('Username')).toHaveAccessibleDescription(message),
    );
  });
});

describe('sign in', () => {
  it('opens the dashboard and keeps only the user in localStorage', async () => {
    mockApi({
      'POST /auth/login': [200, user],
      'GET /links?status=all&page=1': [200, { links: [], total: 0, page: 1, pages: 0 }],
    });
    openApp('/auth/login');
    await type('Username', 'olena');
    await type('Password', 'Secret123');
    await submit('Sign in');

    expect(await screen.findByRole('heading', { name: 'Your links' })).toBeVisible();
    expect(JSON.parse(localStorage.getItem('url-shortener')).state).toEqual({ user });
  });

  it('shows a message when the password is wrong', async () => {
    const message = 'Wrong username or password';
    mockApi({ 'POST /auth/login': [401, { error: { code: 'UNAUTHORIZED', message } }] });
    openApp('/auth/login');
    await type('Username', 'olena');
    await type('Password', 'nope');
    await submit('Sign in');

    expect(await screen.findByText(message)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });
});
