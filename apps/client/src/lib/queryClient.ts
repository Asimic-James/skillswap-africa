import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:            5 * 60 * 1000,   // 5 minutes
      gcTime:               10 * 60 * 1000,  // 10 minutes
      retry:                2,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// ─── Centralised query keys ───────────────────────────────────────────────────
export const queryKeys = {
  // Auth
  me: () => ['auth', 'me'] as const,

  // Jobs
  jobs:       (filters = {}) => ['jobs', 'list', filters] as const,
  job:        (id: string)   => ['jobs', 'detail', id]    as const,
  myJobs:     (role: string) => ['jobs', 'mine', role]    as const,
  jobOffers:  (id: string)   => ['jobs', id, 'offers']    as const,

  // Milestones
  milestones: (jobId: string) => ['milestones', jobId] as const,

  // Payments
  payments:   (jobId: string) => ['payments', jobId]   as const,

  // Commission
  commission:        () => ['commission', 'list']    as const,
  commissionSummary: () => ['commission', 'summary'] as const,

  // Chat
  messages: (jobId: string) => ['chat', jobId, 'messages'] as const,

  // Notifications
  notifications:    () => ['notifications', 'list']    as const,
  unreadCount:      () => ['notifications', 'unread']  as const,

  // Profile
  profile:  (id: string)  => ['users', id]              as const,
  reviews:  (id: string)  => ['users', id, 'reviews']   as const,

  // Agreement
  agreement: (jobId: string) => ['agreements', jobId]  as const,
};