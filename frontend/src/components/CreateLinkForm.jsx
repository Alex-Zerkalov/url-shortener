import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createLink } from '../api/links.js';
import { createLinkSchema } from '../lib/schemas.js';
import { Button } from './Button.jsx';
import styles from './CreateLinkForm.module.css';
import { Select } from './Select.jsx';
import { TextField } from './TextField.jsx';

const LIFETIMES = [
  { value: '1', label: '1 day' },
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: '1 year' },
];

export function CreateLinkForm({ onCreated }) {
  const queryClient = useQueryClient();
  const { register, control, handleSubmit, resetField, setError, formState } = useForm({
    resolver: zodResolver(createLinkSchema),
    defaultValues: { url: '', expiresInDays: '30' },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createLink,
    onSuccess: async ({ code }) => {
      onCreated?.(code);
      resetField('url');
      toast.success('Your short link is ready');
      await queryClient.invalidateQueries({ queryKey: ['links'] });
    },
    onError: ({ details }) => {
      if (details?.url) setError('url', { message: details.url[0] }, { shouldFocus: true });
    },
  });

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit((data) => mutate(data))}>
      <TextField
        className={styles.url}
        label="Long URL"
        type="url"
        inputMode="url"
        autoComplete="off"
        placeholder="https://example.com/a/very/long/address"
        error={formState.errors.url?.message}
        {...register('url')}
      />
      <Controller
        name="expiresInDays"
        control={control}
        render={({ field }) => (
          <Select
            className={styles.lifetime}
            label="Works for"
            options={LIFETIMES}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Button className={styles.submit} type="submit" isLoading={isPending}>
        Shorten
      </Button>
    </form>
  );
}
