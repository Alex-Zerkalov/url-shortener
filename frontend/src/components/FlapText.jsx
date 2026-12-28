import { useEffect, useRef, useState } from 'react';
import styles from './FlapText.module.css';

const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZabcdefghkmnprstuvwxyz23456789';
const STEP = 55;

const randomLetter = () => LETTERS[Math.floor(Math.random() * LETTERS.length)];
const prefersCalm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;

/**
 * Текст на перекидних пластинах, як на табло в аеропорту.
 * Пластини зупиняються зліва направо. Читач екрана отримує одразу готовий текст.
 */
export function FlapText({ text, length = text.length, size = 'md', animate = true }) {
  const target = text.padEnd(length).slice(0, length);
  const [shown, setShown] = useState(() =>
    animate && !prefersCalm() ? ' '.repeat(length) : target,
  );
  const shownRef = useRef(shown);

  useEffect(() => {
    const show = (value) => {
      shownRef.current = value;
      setShown(value);
    };

    const isStill = !animate || prefersCalm();
    const from = shownRef.current.padEnd(length).slice(0, length);
    let tick = isStill ? Infinity : 0;

    const timer = setInterval(
      () => {
        tick += 1;
        const next = [...target].map((letter, i) => {
          if (letter === from[i] || tick >= 4 + i * 1.5) return letter;
          return randomLetter();
        });
        show(next.join(''));
        if (tick >= 4 + length * 1.5) clearInterval(timer);
      },
      isStill ? 0 : STEP,
    );

    return () => clearInterval(timer);
  }, [target, length, animate]);

  return (
    <span className={`${styles.row} ${styles[size]}`}>
      <span className="visually-hidden">{text}</span>
      {[...shown.padEnd(length).slice(0, length)].map((letter, i) => (
        <span key={i} className={styles.flap} aria-hidden="true">
          <span key={letter} className={styles.letter}>
            {letter}
          </span>
        </span>
      ))}
    </span>
  );
}
