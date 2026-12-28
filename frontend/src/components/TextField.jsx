import { useId, useState } from 'react';
import { Icon } from './Icon.jsx';
import styles from './TextField.module.css';

export function TextField({ label, error, hint, type = 'text', className = '', ...props }) {
  const id = useId();
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === 'password';
  const note = error ?? hint;

  return (
    <div className={className}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.control}>
        <input
          {...props}
          id={id}
          className={styles.input}
          type={isPassword && isRevealed ? 'text' : type}
          data-password={isPassword || undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? `${id}-note` : undefined}
        />
        {isPassword && (
          <button
            className={styles.reveal}
            type="button"
            aria-label={isRevealed ? 'Hide password' : 'Show password'}
            onClick={() => setIsRevealed(!isRevealed)}
          >
            <Icon name={isRevealed ? 'eye-off' : 'eye'} size={22} />
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={error ? styles.error : styles.hint}>
          {note}
        </p>
      )}
    </div>
  );
}
