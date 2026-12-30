import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../store/auth.js';

function handleError(error) {
  if (error.status === 401 && useAuth.getState().user) {
    useAuth.getState().endSession();
    toast.error('Your session has ended. Sign in again');
    return;
  }
  toast.error(error.message);
}

export const createQueryClient = () =>
  new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        // Повторюємо лише збої мережі та сервера: на 401 чи 404 відповідь не зміниться.
        retry: (count, error) => count < 2 && (error.status === 0 || error.status >= 500),
      },
    },
  });
