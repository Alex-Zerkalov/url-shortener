import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeLink, mockApi, openApp } from '../test-utils.jsx';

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

describe('link list', () => {
  const pageOf = (links, extra = {}) => [
    200,
    { links, total: links.length, page: 1, pages: 1, ...extra },
  ];
  const old = makeLink('oLd2345', { isActive: false });

  it('shows the facts about every link', async () => {
    mockApi({ 'GET /links?status=all&page=1': pageOf([makeLink('aB3dE6g'), old]) });
    openApp('/dashboard', { signedIn: true });

    const [first, second] = await screen.findAllByRole('article');
    expect(
      within(first).getByRole('link', { name: 'https://short.example/aB3dE6g' }),
    ).toBeVisible();
    expect(within(first).getByText('example.com/aB3dE6g')).toBeVisible();
    expect(within(first).getByText('1 Dec 2026')).toBeVisible();
    expect(within(first).getByText('1,250')).toBeVisible();
    expect(within(first).getByText('Active')).toBeVisible();
    expect(within(second).getByText('Expired')).toBeVisible();
    expect(within(first).getByRole('link', { name: 'Stats for aB3dE6g' })).toHaveAttribute(
      'href',
      '/dashboard/aB3dE6g',
    );
  });

  it('shows a link without an expiry date', async () => {
    const link = makeLink('aB3dE6g', { expiresAt: null });
    mockApi({ 'GET /links?status=all&page=1': pageOf([link]) });
    openApp('/dashboard', { signedIn: true });

    expect(await screen.findByText('No limit')).toBeVisible();
  });

  it('filters by status', async () => {
    mockApi({
      'GET /links?status=all&page=1': pageOf([makeLink('aB3dE6g'), old]),
      'GET /links?status=active&page=1': pageOf([makeLink('aB3dE6g')]),
    });
    openApp('/dashboard', { signedIn: true });
    expect(await screen.findByText('2 links')).toBeVisible();
    await userEvent.click(screen.getByRole('radio', { name: 'Only active' }));

    expect(await screen.findByText('1 link')).toBeVisible();
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
  });

  it('loads the next page', async () => {
    mockApi({
      'GET /links?status=all&page=1': pageOf([makeLink('aaaaaaa')], { total: 2, pages: 2 }),
      'GET /links?status=all&page=2': pageOf([makeLink('bbbbbbb')], {
        total: 2,
        page: 2,
        pages: 2,
      }),
    });
    openApp('/dashboard', { signedIn: true });
    await userEvent.click(await screen.findByRole('button', { name: 'Show more' }));

    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument();
  });

  it('copies the short link', async () => {
    mockApi({ 'GET /links?status=all&page=1': pageOf([makeLink('aB3dE6g')]) });
    openApp('/dashboard', { signedIn: true });
    const actor = userEvent.setup();
    await actor.click(await screen.findByRole('button', { name: /^Copy/ }));

    expect(await screen.findByText('Link copied')).toBeVisible();
    expect(await navigator.clipboard.readText()).toBe('https://short.example/aB3dE6g');
  });

  it('deletes a link only after confirmation', async () => {
    let links = [makeLink('aB3dE6g')];
    const remove = vi.fn(() => {
      links = [];
      return [204];
    });
    mockApi({
      'GET /links?status=all&page=1': () => pageOf(links),
      'DELETE /links/aB3dE6g': remove,
    });
    openApp('/dashboard', { signedIn: true });

    await userEvent.click(await screen.findByRole('button', { name: 'Delete aB3dE6g' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(remove).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Delete aB3dE6g' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete link' }));
    expect(await screen.findByText('The board is empty')).toBeVisible();
    expect(remove).toHaveBeenCalledOnce();
  });

  it('offers to try again when the list does not load', async () => {
    let answer = [400, { error: { code: 'X', message: 'Broken' } }];
    mockApi({ 'GET /links?status=all&page=1': () => answer });
    openApp('/dashboard', { signedIn: true });
    const retry = await screen.findByRole('button', { name: 'Try again' });
    answer = pageOf([makeLink('aB3dE6g')]);
    await userEvent.click(retry);

    expect(await screen.findByRole('article')).toBeVisible();
  });
});
