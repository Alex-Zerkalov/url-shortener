import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { getCurrentUser } from '../api/auth.js';
import { useAuth } from '../store/auth.js';

/** Під час відкриття сайту перевіряє, чи збережений користувач досі має сесію. */
export function SessionCheck() {
  const queryClient = useQueryClient();
  const user = useAuth((state) => state.user);

  useQuery({
    queryKey: ['me'],
    queryFn: getCurrentUser,
    enabled: Boolean(user),
    staleTime: Infinity,
  });

  useEffect(() => {
    // Наступний користувач цього браузера не повинен побачити чужі посилання.
    if (!user) queryClient.clear();
  }, [user, queryClient]);

  return null;
}
