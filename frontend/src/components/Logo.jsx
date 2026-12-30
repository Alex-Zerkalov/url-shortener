import { Link } from 'react-router';
import { Icon } from './Icon.jsx';
import styles from './Logo.module.css';

export function Logo({ to = '/' }) {
  return (
    <Link className={styles.logo} to={to}>
      <span className={styles.sign}>
        <Icon name="arrow-up-right" size={22} />
      </span>
      URL Shortener
    </Link>
  );
}
