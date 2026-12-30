import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from './Button.jsx';
import { FlapText } from './FlapText.jsx';
import { TextField } from './TextField.jsx';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Button', () => {
  it('cannot be pressed twice while loading', async () => {
    const onClick = vi.fn();
    render(
      <Button isLoading onClick={onClick}>
        Shorten
      </Button>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Shorten' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('becomes a link when it has an address', () => {
    render(<Button to="/dashboard">Open</Button>, { wrapper: MemoryRouter });
    expect(screen.getByRole('link', { name: 'Open' })).toHaveAttribute('href', '/dashboard');
  });
});

describe('TextField', () => {
  it('connects the error to the field', () => {
    render(<TextField label="Username" error="Enter a username" />);
    const input = screen.getByRole('textbox', { name: 'Username' });

    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Enter a username');
  });

  it('shows and hides the password', async () => {
    render(<TextField label="Password" type="password" />);
    const input = screen.getByLabelText('Password');

    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });
});

describe('FlapText', () => {
  const letters = (container) =>
    [...container.querySelectorAll('[aria-hidden]')].map((el) => el.textContent).join('');

  it('settles on the text', () => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const { container } = render(<FlapText text="aB3dE6g" />);

    expect(letters(container).trim()).toBe('');
    act(() => vi.advanceTimersByTime(3000));
    expect(letters(container)).toBe('aB3dE6g');
  });

  it('does not move when the visitor asked for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { container } = render(<FlapText text="aB3dE6g" />);

    expect(letters(container)).toBe('aB3dE6g');
  });
});
