import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertDialog } from 'radix-ui';
import { useState } from 'react';
import { toast } from 'sonner';
import { deleteLink } from '../api/links.js';
import { withoutProtocol } from '../lib/format.js';
import { Button } from './Button.jsx';
import styles from './DeleteLinkDialog.module.css';

export function DeleteLinkDialog({ link, children, onDeleted }) {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteLink(link.code),
    onSuccess: () => {
      setIsOpen(false);
      toast.success('Link deleted');
      onDeleted?.();
      return queryClient.invalidateQueries({ queryKey: ['links'] });
    },
  });

  return (
    <AlertDialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialog.Trigger asChild>{children}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={styles.overlay} />
        <AlertDialog.Content className={styles.dialog}>
          <AlertDialog.Title className={styles.title}>Delete this link?</AlertDialog.Title>
          <AlertDialog.Description className={styles.text}>
            <strong>{withoutProtocol(link.shortUrl)}</strong> will stop working, and its statistics
            will be lost. This cannot be undone.
          </AlertDialog.Description>
          <div className={styles.actions}>
            <AlertDialog.Cancel asChild>
              <Button variant="outline">Keep it</Button>
            </AlertDialog.Cancel>
            <Button variant="danger" isLoading={isPending} onClick={() => mutate()}>
              Delete link
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
