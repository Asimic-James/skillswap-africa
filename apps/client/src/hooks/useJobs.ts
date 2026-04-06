import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi, offersApi } from '../lib/api';
import { queryKeys } from '../lib/queryClient';
import { useUIStore } from '../store/ui.store';
import { useAuthStore } from '../store/auth.store';
import { socketEmit } from '../lib/socket';
import type { CreateJobDto, JobFilters } from '../types';

// ─── Fetch job list ───────────────────────────────────────────────────────────
export function useJobs(filters: JobFilters = {}) {
  return useQuery({
    queryKey: queryKeys.jobs(filters),
    queryFn:  () => jobsApi.getAll(filters),
    select:   (d) => d.data,
  });
}

// ─── Fetch single job ─────────────────────────────────────────────────────────
export function useJob(id: string) {
  return useQuery({
    queryKey: queryKeys.job(id),
    queryFn:  () => jobsApi.getOne(id),
    enabled:  !!id,
  });
}

// ─── Fetch my jobs ────────────────────────────────────────────────────────────
export function useMyJobs() {
  const { activeRole } = useAuthStore();
  return useQuery({
    queryKey: queryKeys.myJobs(activeRole),
    queryFn:  () => jobsApi.getMyJobs(activeRole),
  });
}

// ─── Create job ───────────────────────────────────────────────────────────────
export function useCreateJob() {
  const qc             = useQueryClient();
  const { success, error } = useUIStore();

  return useMutation({
    mutationFn: (dto: CreateJobDto) => jobsApi.create(dto),
    onSuccess: (job) => {
      qc.invalidateQueries({ queryKey: queryKeys.jobs() });
      qc.invalidateQueries({ queryKey: queryKeys.myJobs('client') });
      success(`Job "${job.title}" posted!`);

      // If dispatch job, emit socket ping to nearby providers
      if (job.mode === 'dispatch') {
        socketEmit.postDispatchJob({
          jobId:     job.id,
          title:     job.title,
          category:  job.category,
          budgetMin: job.budgetMin,
          budgetMax: job.budgetMax,
          location:  job.location,
          lat:       job.lat,
          lng:       job.lng,
          radius:    job.radius ?? 15,
        });
      }
    },
    onError: (err: Error) => error(err.message || 'Failed to post job'),
  });
}

// ─── Accept offer ─────────────────────────────────────────────────────────────
export function useAcceptOffer(jobId: string) {
  const qc             = useQueryClient();
  const { success, error } = useUIStore();

  return useMutation({
    mutationFn: (offerId: string) => jobsApi.acceptOffer(jobId, offerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.job(jobId) });
      qc.invalidateQueries({ queryKey: queryKeys.myJobs('client') });
      success('Offer accepted! Smart Agreement created.');
    },
    onError: (err: Error) => error(err.message),
  });
}

// ─── Complete job ─────────────────────────────────────────────────────────────
export function useCompleteJob() {
  const qc             = useQueryClient();
  const { success, error } = useUIStore();

  return useMutation({
    mutationFn: (jobId: string) => jobsApi.complete(jobId),
    onSuccess: (job) => {
      qc.invalidateQueries({ queryKey: queryKeys.job(job.id) });
      qc.invalidateQueries({ queryKey: queryKeys.myJobs('client') });
      success('Job marked complete!');
    },
    onError: (err: Error) => error(err.message),
  });
}

// ─── Cancel job ───────────────────────────────────────────────────────────────
export function useCancelJob() {
  const qc             = useQueryClient();
  const { success, error } = useUIStore();

  return useMutation({
    mutationFn: (jobId: string) => jobsApi.cancel(jobId),
    onSuccess: (job) => {
      qc.invalidateQueries({ queryKey: queryKeys.job(job.id) });
      success('Job cancelled.');
    },
    onError: (err: Error) => error(err.message),
  });
}

// ─── Make offer ───────────────────────────────────────────────────────────────
export function useMakeOffer(jobId: string) {
  const qc             = useQueryClient();
  const { success, error } = useUIStore();

  return useMutation({
    mutationFn: (data: { price: number; message: string; eta: string }) =>
      offersApi.create(jobId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.jobOffers(jobId) });
      success('Offer sent!');
    },
    onError: (err: Error) => error(err.message),
  });
}

// ─── Fetch offers for a job ───────────────────────────────────────────────────
export function useJobOffers(jobId: string) {
  return useQuery({
    queryKey: queryKeys.jobOffers(jobId),
    queryFn:  () => offersApi.getForJob(jobId),
    enabled:  !!jobId,
  });
}