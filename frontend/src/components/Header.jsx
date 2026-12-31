import { useMutation } from '@tanstack/react-query';
import { logout } from '../api/auth.js';
import { useAuth } from '../store/auth.js';
import { Button } from './Button.jsx';
import styles from './Header.module.css';
import { Icon } from './Icon.jsx';
import { Logo } from './Logo.jsx';

export function Header() {
  const { user, signOut } = useAuth();
  // Якщо сервер не відповів, сесія ще жива, тому лишаємо користувача в системі.
  const { mutate, isPending } = useMutation({ mutationFn: logout, onSuccess: signOut });

  return (
    <header className={`container ${styles.header}`}>
      <Logo to={user ? '/dashboard' : '/'} />
      {user ? (
        <div className={styles.account}>
          <span className={styles.name}>{user.username}</span>
          <button
            className={styles.logout}
            type="button"
            disabled={isPending}
            onClick={() => mutate()}
          >
            <Icon name="log-out" size={22} />
            <span>Log out</span>
          </button>
        </div>
      ) : (
        <nav className={styles.guest} aria-label="Account">
          <Button className={styles.signIn} to="/auth/login" variant="sign">
            Sign in
          </Button>
          <Button className={styles.signUp} to="/auth/register">
            Sign up
          </Button>
        </nav>
      )}
    </header>
  );
}
