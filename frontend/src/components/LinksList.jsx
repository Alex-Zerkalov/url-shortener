import { useInfiniteQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { RadioGroup } from 'radix-ui';
import { useState } from 'react';
import { getLinks } from '../api/links.js';
import { formatNumber } from '../lib/format.js';
import { Button } from './Button.jsx';
import { LinkRow } from './LinkRow.jsx';
import styles from './LinksList.module.css';

const FILTERS = [
  { value: 'all', label: 'All links' },
  { value: 'active', label: 'Only active' },
];

const EMPTY = {
  all: ['The board is empty', 'Paste a long URL above and press Shorten.'],
  active: ['No active links', 'Create a new one or look at all links.'],
};

export function LinksList({ newCode }) {
  const [status, setStatus] = useState('all');
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['links', status],
      queryFn: ({ pageParam }) => getLinks({ status, page: pageParam }),
      initialPageParam: 1,
      getNextPageParam: ({ page, pages }) => (page < pages ? page + 1 : undefined),
    });

  const links = data?.pages.flatMap((page) => page.links) ?? [];

  return (
    <section aria-label="Links">
      <div className={styles.toolbar}>
        <RadioGroup.Root
          className={styles.filter}
          value={status}
          onValueChange={setStatus}
          aria-label="Show"
        >
          {FILTERS.map(({ value, label }) => (
            <RadioGroup.Item key={value} className={styles.option} value={value}>
              {value === status && (
                <motion.span
                  className={styles.marker}
                  layoutId="links-filter"
                  transition={{ duration: 0.25 }}
                />
              )}
              <span>{label}</span>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
        {data && (
          <p className={styles.total} role="status">
            {formatNumber(data.pages[0].total)} {data.pages[0].total === 1 ? 'link' : 'links'}
          </p>
        )}
      </div>

      <div className={styles.board}>
        {isPending && (
          <ul aria-label="Loading links" aria-busy="true">
            {[1, 2, 3].map((key) => (
              <li key={key} className={styles.skeleton} />
            ))}
          </ul>
        )}

        {isError && !data && (
          <div className={styles.message}>
            <h2>The links did not load</h2>
            <p>Check your internet and try again.</p>
            <Button variant="sign" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}

        {data && links.length === 0 && (
          <div className={styles.message}>
            <h2>{EMPTY[status][0]}</h2>
            <p>{EMPTY[status][1]}</p>
          </div>
        )}

        {links.length > 0 && (
          <ul>
            <AnimatePresence initial={false}>
              {links.map((link) => (
                <motion.li
                  key={link.code}
                  className={styles.item}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <LinkRow link={link} isNew={link.code === newCode} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {hasNextPage && (
        <Button
          className={styles.more}
          variant="outline"
          isLoading={isFetchingNextPage}
          onClick={() => fetchNextPage()}
        >
          Show more
        </Button>
      )}
    </section>
  );
}
