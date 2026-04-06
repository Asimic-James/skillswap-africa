import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,  // data stays fresh for 5 minutes
      gcTime:    10 * 60 * 1000, // keeps data in cache for 10 minutes
      retry:     2,               // retry failed requests twice
    },
  },
});