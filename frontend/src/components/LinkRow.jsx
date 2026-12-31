import { Link } from 'react-router';
import { formatDate, formatNumber, withoutProtocol } from '../lib/format.js';
import { CopyButton } from './CopyButton.jsx';
import { DeleteLinkDialog } from './DeleteLinkDialog.jsx';
import { FlapText } from './FlapText.jsx';
import { Icon } from './Icon.jsx';
import styles from './LinkRow.module.css';
import { Status } from './Status.jsx';

export function LinkRow({ link, isNew }) {
  const { code, shortUrl, originalUrl, createdAt, expiresAt, clicks, isActive } = link;
  const host = withoutProtocol(shortUrl).slice(0, -code.length);

  return (
    <article className={styles.row}>
      <div className={styles.links}>
        <div className={styles.short}>
          <a href={shortUrl} target="_blank" rel="noreferrer" aria-label={shortUrl}>
            <span className={styles.host}>{host}</span>
            <FlapText text={code} animate={isNew} />
          </a>
          <CopyButton text={shortUrl} />
        </div>
        <a
          className={styles.original}
          href={originalUrl}
          title={originalUrl}
          target="_blank"
          rel="noreferrer"
        >
          {withoutProtocol(originalUrl)}
        </a>
      </div>

      <dl className={styles.facts}>
        <div>
          <dt>Created</dt>
          <dd>{formatDate(createdAt)}</dd>
        </div>
        <div>
          <dt>{isActive ? 'Works until' : 'Worked until'}</dt>
          <dd>{expiresAt ? formatDate(expiresAt) : 'No limit'}</dd>
        </div>
        <div>
          <dt>Clicks</dt>
          <dd className={styles.clicks}>{formatNumber(clicks)}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <Status isActive={isActive} onBoard />
          </dd>
        </div>
      </dl>

      <div className={styles.actions}>
        <Link className={styles.stats} to={`/dashboard/${code}`} aria-label={`Stats for ${code}`}>
          <Icon name="chart" />
          Stats
        </Link>
        <DeleteLinkDialog link={link}>
          <button className={styles.delete} type="button" aria-label={`Delete ${code}`}>
            <Icon name="trash" />
            Delete
          </button>
        </DeleteLinkDialog>
      </div>
    </article>
  );
}
