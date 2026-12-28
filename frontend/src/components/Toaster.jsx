import { Toaster as Sonner } from 'sonner';
import styles from './Toaster.module.css';

export function Toaster() {
  return (
    <Sonner
      position="top-center"
      icons={{ success: null, error: null }}
      toastOptions={{
        unstyled: true,
        classNames: { toast: styles.toast, error: styles.error, success: styles.success },
      }}
    />
  );
}
