import styles from './Status.module.css';

export function Status({ isActive, onBoard = false }) {
  return (
    <span
      className={styles.status}
      data-active={isActive || undefined}
      data-on-board={onBoard || undefined}
    >
      {isActive ? 'Active' : 'Expired'}
    </span>
  );
}
