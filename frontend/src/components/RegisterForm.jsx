import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { register as registerUser } from '../api/auth.js';
import { registerSchema } from '../lib/schemas.js';
import styles from './AuthForm.module.css';
import { Button } from './Button.jsx';
import { TextField } from './TextField.jsx';

export function RegisterForm() {
  const navigate = useNavigate();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', password: '', repeatPassword: '' },
  });
  const { errors } = formState;

  const { mutate, isPending } = useMutation({
    mutationFn: ({ username, password }) => registerUser({ username, password }),
    onSuccess: ({ username }) => {
      toast.success('Account created. Now sign in');
      navigate('/auth/login', { state: { username } });
    },
    onError: ({ status, message, details }) => {
      // Зайняте ім'я сервер повертає без details, тому показуємо його під полем самі.
      if (status === 409) setError('username', { message }, { shouldFocus: true });
      for (const [field, [message]] of Object.entries(details ?? {})) {
        setError(field, { message }, { shouldFocus: true });
      }
    },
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
        autoComplete="new-password"
        hint="At least 8 characters with a digit, a lowercase and an uppercase letter"
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Repeat password"
        type="password"
        autoComplete="new-password"
        error={errors.repeatPassword?.message}
        {...register('repeatPassword')}
      />
      <Button type="submit" isLoading={isPending}>
        Sign up
      </Button>
      <p className={styles.note}>
        Already have an account? <Link to="/auth/login">Sign in</Link>
      </p>
    </form>
  );
}
