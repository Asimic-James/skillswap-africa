import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ProviderTier, Category, JobStatus, MilestoneStatus } from '../types';

// ─── Tailwind class merge ────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Currency ────────────────────────────────────────────────────────────────
export function formatCurrency(amount: number, currency = '₦'): string {
  return `${currency}${amount.toLocaleString('en-NG')}`;
}

export function formatCurrencyShort(amount: number): string {
  if (amount >= 1_000_000) return `₦${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000)     return `₦${(amount / 1_000).toFixed(1)}K`;
  return formatCurrency(amount);
}

// ─── Date / Time ─────────────────────────────────────────────────────────────
export function timeAgo(dateStr: string): string {
  const date  = new Date(dateStr);
  const now   = new Date();
  const secs  = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (secs < 60)       return 'just now';
  if (secs < 3600)     return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400)    return `${Math.floor(secs / 3600)}h ago`;
  if (secs < 604800)   return `${Math.floor(secs / 86400)}d ago`;
  return date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('en-NG', {
    hour: '2-digit', minute: '2-digit',
  });
}

export function daysUntil(dateStr: string): number {
  const now  = new Date();
  const date = new Date(dateStr);
  return Math.ceil((date.getTime() - now.getTime()) / 86400000);
}

// ─── Provider Tier ───────────────────────────────────────────────────────────
export const TIER_CONFIG: Record<ProviderTier, { label: string; emoji: string; color: string; bg: string }> = {
  starter: { label: 'Starter', emoji: '🟢', color: '#16a34a', bg: '#dcfce7' },
  rising:  { label: 'Rising',  emoji: '🔵', color: '#1d4ed8', bg: '#dbeafe' },
  pro:     { label: 'Pro',     emoji: '🟣', color: '#7c3aed', bg: '#ede9fe' },
  elite:   { label: 'Elite',   emoji: '🌟', color: '#b45309', bg: '#fef3c7' },
};

export function getTierLabel(tier: ProviderTier): string {
  return `${TIER_CONFIG[tier].emoji} ${TIER_CONFIG[tier].label}`;
}

// ─── Category ────────────────────────────────────────────────────────────────
export const CATEGORY_CONFIG: Record<Category, { label: string; icon: string; color: string }> = {
  design:      { label: 'Design',      icon: '🎨', color: '#f97316' },
  code:        { label: 'Code',        icon: '💻', color: '#3b82f6' },
  video:       { label: 'Video',       icon: '🎬', color: '#8b5cf6' },
  writing:     { label: 'Writing',     icon: '✍️', color: '#10b981' },
  music:       { label: 'Music',       icon: '🎵', color: '#ec4899' },
  photography: { label: 'Photography', icon: '📸', color: '#f59e0b' },
  marketing:   { label: 'Marketing',   icon: '📣', color: '#14b8a6' },
  other:       { label: 'Other',       icon: '⚡', color: '#6b7280' },
};

// ─── Job Status ───────────────────────────────────────────────────────────────
export const JOB_STATUS_CONFIG: Record<JobStatus, { label: string; color: string; bg: string }> = {
  open:        { label: 'Open',        color: '#16a34a', bg: '#dcfce7' },
  negotiating: { label: 'Negotiating', color: '#d97706', bg: '#fef3c7' },
  active:      { label: 'Active',      color: '#2563eb', bg: '#dbeafe' },
  in_progress: { label: 'In Progress', color: '#7c3aed', bg: '#ede9fe' },
  completed:   { label: 'Completed',   color: '#16a34a', bg: '#dcfce7' },
  disputed:    { label: 'Disputed',    color: '#dc2626', bg: '#fee2e2' },
  cancelled:   { label: 'Cancelled',   color: '#6b7280', bg: '#f3f4f6' },
};

// ─── Milestone Status ────────────────────────────────────────────────────────
export const MS_STATUS_CONFIG: Record<MilestoneStatus, { label: string; icon: string; color: string; bg: string }> = {
  pending:   { label: 'Pending',   icon: '○', color: '#6b7280', bg: '#f3f4f6' },
  funded:    { label: 'Pay Now',   icon: '●', color: '#b45309', bg: '#fef3c7' },
  submitted: { label: 'Review',    icon: '↑', color: '#1d4ed8', bg: '#dbeafe' },
  approved:  { label: 'Approved',  icon: '✓', color: '#7c3aed', bg: '#ede9fe' },
  paid:      { label: 'Paid',      icon: '✓', color: '#16a34a', bg: '#dcfce7' },
};

// ─── Distance ────────────────────────────────────────────────────────────────
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R    = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a    =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Misc ────────────────────────────────────────────────────────────────────
export function generateId(): string {
  return crypto.randomUUID();
}

export function truncate(str: string, maxLen: number): string {
  return str.length <= maxLen ? str : `${str.slice(0, maxLen)}…`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase();
}

export function commissionRate(mode: 'dispatch' | 'project'): number {
  return mode === 'dispatch' ? 0.08 : 0.12;
}

export function calcCommission(amount: number, mode: 'dispatch' | 'project'): number {
  return Math.round(amount * commissionRate(mode));
}