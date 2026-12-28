import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router';
import { login } from '../api/auth.js';
import { loginSchema } from '../lib/schemas.js';
import { useAuth } from '../store/auth.js';
import styles from './AuthForm.module.css';
import { Button } from './Button.jsx';
import { TextField } from './TextField.jsx';

export function LoginForm() {
  const signIn = useAuth((state) => state.signIn);
  // Після реєстрації ім'я вже відоме, лишається ввести пароль.
  const username = useLocation().state?.username ?? '';
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username, password: '' },
  });
  const { errors } = formState;

  // Перехід на /dashboard робить GuestRoute, щойно з'являється користувач.
  const { mutate, isPending } = useMutation({
    mutationFn: login,
    onSuccess: signIn,
  });

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit((data) => mutate(data))}>
      <TextField
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.username?.message}
        {...register('username')}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" isLoading={isPending}>
        Sign in
      </Button>
      <p className={styles.note}>
        No account yet? <Link to="/auth/register">Sign up</Link>
      </p>
    </form>
  );
}
