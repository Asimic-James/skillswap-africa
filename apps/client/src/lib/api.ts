import axios, { type AxiosError } from 'axios';
import type {
  Job, User, Message, Payment, Commission, Notification,
  Offer, Milestone, SmartAgreement, Review,
  CreateJobDto, LoginDto, RegisterDto, ConfirmPaymentDto,
  JobFilters, PaginatedResponse,
} from '../types';

// ─── Instance ─────────────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor — attach JWT ─────────────────────────────────────────
api.interceptors.request.use((config) => {
  // Read token directly from localStorage to avoid circular import with store
  const raw = localStorage.getItem('skillswap-auth');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const token  = parsed?.state?.accessToken as string | undefined;
      if (token) config.headers.Authorization = `Bearer ${token}`;
    } catch {
      // ignore
    }
  }
  return config;
});

// ─── Response interceptor — unwrap data / handle 401 ──────────────────────────
api.interceptors.response.use(
  (res) => res.data,
  (error: AxiosError<{ message: string }>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('skillswap-auth');
      window.location.href = '/auth';
    }
    return Promise.reject(
      new Error(error.response?.data?.message ?? error.message ?? 'Request failed'),
    );
  },
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login:    (dto: LoginDto)    => api.post<never, { user: User; accessToken: string }>('/auth/login', dto),
  register: (dto: RegisterDto) => api.post<never, { user: User; accessToken: string }>('/auth/register', dto),
  me:       ()                 => api.get<never, User>('/auth/me'),
  logout:   ()                 => api.post<never, void>('/auth/logout'),
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const usersApi = {
  getProfile:   (id: string)       => api.get<never, User>(`/users/${id}`),
  updateProfile:(data: Partial<User>) => api.patch<never, User>('/users/me', data),
  getReviews:   (id: string)       => api.get<never, Review[]>(`/users/${id}/reviews`),
  addSkill:     (name: string, category: string) => api.post<never, User>('/users/me/skills', { name, category }),
  setBankDetails: (data: { bankName: string; accountNumber: string; accountName: string }) =>
    api.post<never, User>('/users/me/bank-details', data),
  verifyBvn:    (bvn: string)      => api.post<never, { verified: boolean }>('/users/me/verify-bvn', { bvn }),
  setOnline:    (online: boolean)  => api.patch<never, void>('/users/me/online', { isOnline: online }),
};

// ─── Jobs ─────────────────────────────────────────────────────────────────────
export const jobsApi = {
  getAll:      (filters?: JobFilters)               => api.get<never, PaginatedResponse<Job>>('/jobs', { params: filters }),
  getOne:      (id: string)                         => api.get<never, Job>(`/jobs/${id}`),
  create:      (dto: CreateJobDto)                  => api.post<never, Job>('/jobs', dto),
  update:      (id: string, dto: Partial<CreateJobDto>) => api.patch<never, Job>(`/jobs/${id}`, dto),
  cancel:      (id: string)                         => api.post<never, Job>(`/jobs/${id}/cancel`),
  complete:    (id: string)                         => api.post<never, Job>(`/jobs/${id}/complete`),
  acceptOffer: (jobId: string, offerId: string)     => api.post<never, Job>(`/jobs/${jobId}/offers/${offerId}/accept`),
  getMyJobs:   (role: 'client' | 'provider')        => api.get<never, Job[]>(`/jobs/mine?role=${role}`),
};

// ─── Offers ───────────────────────────────────────────────────────────────────
export const offersApi = {
  create: (jobId: string, data: { price: number; message: string; eta: string }) =>
    api.post<never, Offer>(`/jobs/${jobId}/offers`, data),
  getForJob: (jobId: string) => api.get<never, Offer[]>(`/jobs/${jobId}/offers`),
};

// ─── Milestones ───────────────────────────────────────────────────────────────
export const milestonesApi = {
  getForJob:  (jobId: string)                     => api.get<never, Milestone[]>(`/jobs/${jobId}/milestones`),
  submit:     (id: string, formData: FormData)    => api.post<never, Milestone>(`/milestones/${id}/submit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  approve:    (id: string)                        => api.post<never, Milestone>(`/milestones/${id}/approve`),
  requestExt: (id: string, newDate: string)       => api.post<never, Milestone>(`/milestones/${id}/extend`, { newDate }),
};

// ─── Payments ─────────────────────────────────────────────────────────────────
export const paymentsApi = {
  confirm:       (dto: ConfirmPaymentDto)          => api.post<never, Payment>('/payments/confirm', dto),
  getForJob:     (jobId: string)                   => api.get<never, Payment[]>(`/payments/job/${jobId}`),
  uploadProof:   (paymentId: string, file: File)   => {
    const form = new FormData();
    form.append('proof', file);
    return api.post<never, Payment>(`/payments/${paymentId}/proof`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ─── Commission ───────────────────────────────────────────────────────────────
export const commissionApi = {
  getAll:    ()                => api.get<never, Commission[]>('/commission'),
  getSummary: ()               => api.get<never, { pending: number; collected: number; total: number }>('/commission/summary'),
};

// ─── Smart Agreements ─────────────────────────────────────────────────────────
export const agreementsApi = {
  getForJob: (jobId: string)   => api.get<never, SmartAgreement>(`/agreements/job/${jobId}`),
  sign:      (jobId: string)   => api.post<never, SmartAgreement>(`/agreements/job/${jobId}/sign`),
};

// ─── Chat ─────────────────────────────────────────────────────────────────────
export const chatApi = {
  getMessages:  (jobId: string) => api.get<never, Message[]>(`/chat/${jobId}/messages`),
  sendMessage:  (jobId: string, content: string, type = 'text') =>
    api.post<never, Message>(`/chat/${jobId}/messages`, { content, type }),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsApi = {
  getAll:    ()              => api.get<never, Notification[]>('/notifications'),
  markRead:  (id: string)    => api.patch<never, Notification>(`/notifications/${id}/read`),
  markAllRead: ()            => api.post<never, void>('/notifications/read-all'),
  getUnreadCount: ()         => api.get<never, { count: number }>('/notifications/unread-count'),
};