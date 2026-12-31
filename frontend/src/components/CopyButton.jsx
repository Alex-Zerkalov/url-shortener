import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import styles from './CopyButton.module.css';
import { Icon } from './Icon.jsx';

export function CopyButton({ text }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return undefined;
    const timer = setTimeout(() => setIsCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      toast.success('Link copied');
    } catch {
      toast.error('The browser did not allow copying. Select the link and copy it yourself');
    }
  };

  return (
    <button className={styles.button} type="button" aria-label={`Copy ${text}`} onClick={copy}>
      <Icon name={isCopied ? 'check' : 'copy'} size={20} />
    </button>
  );
}
