import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { milestonesApi } from '../lib/api';
import { queryKeys } from '../lib/queryClient';
import { useUIStore } from '../store/ui.store';

export function useMilestones(jobId: string) {
  const qc             = useQueryClient();
  const { success, error } = useUIStore();

  // ── Fetch milestones ───────────────────────────────────────────────────────
  const query = useQuery({
    queryKey: queryKeys.milestones(jobId),
    queryFn:  () => milestonesApi.getForJob(jobId),
    enabled:  !!jobId,
  });

  // ── Submit deliverable ─────────────────────────────────────────────────────
  const submitMutation = useMutation({
    mutationFn: ({ milestoneId, formData }: { milestoneId: string; formData: FormData }) =>
      milestonesApi.submit(milestoneId, formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.milestones(jobId) });
      qc.invalidateQueries({ queryKey: queryKeys.job(jobId) });
      success('Deliverable submitted for client review!');
    },
    onError: (err: Error) => error(err.message),
  });

  // ── Approve milestone ──────────────────────────────────────────────────────
  const approveMutation = useMutation({
    mutationFn: (milestoneId: string) => milestonesApi.approve(milestoneId),
    onSuccess: (ms) => {
      qc.invalidateQueries({ queryKey: queryKeys.milestones(jobId) });
      success(`Milestone "${ms.title}" approved! Pay provider to release funds.`);
    },
    onError: (err: Error) => error(err.message),
  });

  // ── Request extension ──────────────────────────────────────────────────────
  const extendMutation = useMutation({
    mutationFn: ({ milestoneId, newDate }: { milestoneId: string; newDate: string }) =>
      milestonesApi.requestExt(milestoneId, newDate),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.milestones(jobId) });
      success('Extension request sent to client.');
    },
    onError: (err: Error) => error(err.message),
  });

  // ── Helpers ────────────────────────────────────────────────────────────────
  const milestones  = query.data ?? [];
  const totalAmount = milestones.reduce((s, m) => s + m.amount, 0);
  const paidAmount  = milestones.filter((m) => m.status === 'paid').reduce((s, m) => s + m.amount, 0);
  const progress    = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0;
  const nextPending = milestones.find((m) => m.status === 'funded' || m.status === 'submitted');

  return {
    milestones,
    isLoading:   query.isLoading,
    totalAmount,
    paidAmount,
    progress,
    nextPending,

    submit:        submitMutation.mutate,
    approve:       approveMutation.mutate,
    requestExtend: extendMutation.mutate,

    isSubmitting:  submitMutation.isPending,
    isApproving:   approveMutation.isPending,
    isExtending:   extendMutation.isPending,
  };
}