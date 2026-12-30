import { QueryClient } from '@tanstack/react-query';
import { worthRetrying } from '@/lib/axios';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, retry: (failures, error) => failures < 1 && worthRetrying(error), refetchOnWindowFocus: false },
    },
  });
}
