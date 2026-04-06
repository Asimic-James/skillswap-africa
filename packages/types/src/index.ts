// ─── Enums / Literals ──────────────────────────────────────────────────────
export type UserRole       = 'client' | 'provider' | 'both';
export type ActiveRole     = 'client' | 'provider';
export type ProviderTier   = 'starter' | 'rising' | 'pro' | 'elite';
export type JobMode        = 'dispatch' | 'project';
export type JobStatus      = 'open' | 'negotiating' | 'active' | 'in_progress' | 'completed' | 'disputed' | 'cancelled';
export type MilestoneStatus= 'pending' | 'funded' | 'submitted' | 'approved' | 'paid';
export type Category       = 'design' | 'code' | 'video' | 'writing' | 'music' | 'photography' | 'marketing' | 'other';
export type ToastType      = 'success' | 'error' | 'info' | 'warning';
export type NotifType      = 'offer' | 'payment' | 'milestone' | 'message' | 'system' | 'dispute';

// ─── User ───────────────────────────────────────────────────────────────────
export interface BankDetails {
  bankName:      string;
  accountNumber: string;
  accountName:   string;
  isVerified:    boolean;
}

export interface Skill {
  id:          string;
  name:        string;
  category:    Category;
  verified:    boolean;
  verifiedAt?: string;
}

export interface User {
  id:            string;
  name:          string;
  email?:        string;
  phone:         string;
  role:          UserRole;
  avatar?:       string;
  bio?:          string;
  location?:     string;
  lat?:          number;
  lng?:          number;
  tier:          ProviderTier;
  rating:        number;
  reviewCount:   number;
  completedJobs: number;
  totalEarned:   number;
  swapsCount:    number;
  isOnline:      boolean;
  trustScore:    number;
  isVerified:    boolean;
  bvnVerified:   boolean;
  skills:        Skill[];
  bankDetails?:  BankDetails;
  createdAt:     string;
}

export type UserSummary = Pick<User, 'id' | 'name' | 'avatar' | 'rating' | 'tier' | 'isOnline' | 'location'>;

// ─── Job ────────────────────────────────────────────────────────────────────
export interface Deliverable {
  id:         string;
  name:       string;
  url:        string;
  type:       string;
  uploadedAt: string;
}

export interface Milestone {
  id:           string;
  jobId:        string;
  title:        string;
  description:  string;
  amount:       number;
  percentage:   number;
  status:       MilestoneStatus;
  dueDate:      string;
  order:        number;
  submittedAt?: string;
  approvedAt?:  string;
  paidAt?:      string;
  deliverables: Deliverable[];
}

export interface Offer {
  id:         string;
  jobId:      string;
  provider:   UserSummary;
  price:      number;
  message:    string;
  eta:        string;
  distance?:  number;
  isAccepted: boolean;
  createdAt:  string;
}

export interface Job {
  id:           string;
  title:        string;
  description:  string;
  category:     Category;
  mode:         JobMode;
  status:       JobStatus;
  client:       UserSummary;
  provider?:    UserSummary;
  budgetMin:    number;
  budgetMax:    number;
  agreedPrice?: number;
  location:     string;
  lat?:         number;
  lng?:         number;
  radius?:      number;
  tags:         string[];
  deadline?:    string;
  milestones:   Milestone[];
  offers:       Offer[];
  createdAt:    string;
  updatedAt:    string;
}

// ─── Chat ───────────────────────────────────────────────────────────────────
export type MessageType = 'text' | 'offer' | 'system' | 'deal' | 'image';

export interface Message {
  id:          string;
  jobId:       string;
  senderId:    string;
  senderName:  string;
  senderAvatar?: string;
  content:     string;
  type:        MessageType;
  isRead:      boolean;
  createdAt:   string;
}

// ─── Payment ────────────────────────────────────────────────────────────────
export interface Payment {
  id:             string;
  jobId:          string;
  milestoneId?:   string;
  payerId:        string;
  amount:         number;
  status:         'pending' | 'confirmed' | 'failed';
  proofUrl?:      string;
  transactionRef?: string;
  confirmedAt?:   string;
  createdAt:      string;
}

// ─── Commission ─────────────────────────────────────────────────────────────
export interface Commission {
  id:           string;
  jobId:        string;
  jobTitle:     string;
  amount:       number;
  rate:         number;
  status:       'pending' | 'collected' | 'failed';
  dueDate:      string;
  collectedAt?: string;
  createdAt:    string;
}

// ─── Smart Agreement ─────────────────────────────────────────────────────────
export interface SmartAgreement {
  id:               string;
  jobId:            string;
  clientId:         string;
  providerId:       string;
  terms:            string;
  totalAmount:      number;
  signedByClient:   boolean;
  signedByProvider: boolean;
  clientSignedAt?:  string;
  providerSignedAt?: string;
  createdAt:        string;
}

// ─── Notifications ──────────────────────────────────────────────────────────
export interface Notification {
  id:        string;
  userId:    string;
  type:      NotifType;
  title:     string;
  body:      string;
  isRead:    boolean;
  jobId?:    string;
  createdAt: string;
}

// ─── Review ─────────────────────────────────────────────────────────────────
export interface Review {
  id:        string;
  jobId:     string;
  reviewer:  UserSummary;
  rating:    number;
  comment:   string;
  createdAt: string;
}

// ─── DTOs ───────────────────────────────────────────────────────────────────
export interface CreateJobDto {
  title:       string;
  description: string;
  category:    Category;
  mode:        JobMode;
  budgetMin:   number;
  budgetMax:   number;
  location:    string;
  lat?:        number;
  lng?:        number;
  radius?:     number;
  tags?:       string[];
  deadline?:   string;
}

export interface LoginDto {
  phone:    string;
  password: string;
}

export interface RegisterDto {
  name:     string;
  phone:    string;
  password: string;
  role:     UserRole;
}

export interface ConfirmPaymentDto {
  jobId:           string;
  milestoneId?:    string;
  amount:          number;
  transactionRef?: string;
  proofUrl?:       string;
}

export interface JobFilters {
  category?: Category;
  mode?:     JobMode;
  status?:   JobStatus;
  location?: string;
  page?:     number;
  limit?:    number;
}

// ─── API Response wrappers ──────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data:  T[];
  total: number;
  page:  number;
  limit: number;
  pages: number;
}

export interface ApiError {
  message:    string;
  statusCode: number;
}

// ─── Socket events ──────────────────────────────────────────────────────────
export interface DispatchOfferEvent {
  offer: Offer;
}

export interface DispatchNewJobEvent {
  jobId:    string;
  title:    string;
  category: Category;
  budget:   { min: number; max: number };
  location: string;
  postedAt: string;
}

export interface ChatMessageEvent {
  jobId:   string;
  message: Message;
}

export interface TypingEvent {
  jobId: string;
  userId: string;
}