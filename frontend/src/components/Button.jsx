import { Link } from 'react-router';
import styles from './Button.module.css';

/** Кнопка або посилання з виглядом кнопки, якщо передано `to`. */
export function Button({ variant = 'primary', isLoading = false, className = '', ...props }) {
  const classes = `${styles.button} ${styles[variant]} ${className}`;
  const { to, children, disabled, type = 'button', ...rest } = props;

  if (to) {
    return (
      <Link className={classes} to={to} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {children}
      {isLoading && <span className={styles.progress} aria-hidden="true" />}
    </button>
  );
}
