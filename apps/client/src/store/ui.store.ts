import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { ToastType } from '../types';

// ─── Toast ───────────────────────────────────────────────────────────────────
export interface Toast {
  id:       string;
  type:     ToastType;
  message:  string;
  duration: number;
}

// ─── Modal ───────────────────────────────────────────────────────────────────
export type ModalId =
  | 'post-job'
  | 'post-dispatch'
  | 'smart-agreement'
  | 'accept-offer'
  | 'dispute'
  | 'confirm-payment'
  | 'milestone-submit'
  | 'bvn-verify'
  | 'bank-details'
  | 'add-skill'
  | 'confirm-complete'
  | null;

interface UIState {
  // ── Toasts ────────────────────────────────────
  toasts:        Toast[];

  // ── Modal ────────────────────────────────────
  modalId:       ModalId;
  modalData:     Record<string, unknown>;

  // ── Sidebar (mobile) ─────────────────────────
  sidebarOpen:   boolean;

  // ── Bottom sheet ─────────────────────────────
  bottomSheetOpen: boolean;

  // ── Actions: Toast ───────────────────────────
  addToast:    (type: ToastType, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
  success:     (message: string) => void;
  error:       (message: string) => void;
  info:        (message: string) => void;
  warning:     (message: string) => void;

  // ── Actions: Modal ───────────────────────────
  openModal:   (id: ModalId, data?: Record<string, unknown>) => void;
  closeModal:  () => void;

  // ── Actions: Sidebar ─────────────────────────
  toggleSidebar: () => void;
  closeSidebar:  () => void;
}

export const useUIStore = create<UIState>()(
  immer((set, get) => ({
    toasts:          [],
    modalId:         null,
    modalData:       {},
    sidebarOpen:     false,
    bottomSheetOpen: false,

    addToast: (type, message, duration = 3500) =>
      set((s) => {
        const id = crypto.randomUUID();
        s.toasts.push({ id, type, message, duration });
        // Schedule removal
        setTimeout(() => get().removeToast(id), duration);
      }),

    removeToast: (id) =>
      set((s) => { s.toasts = s.toasts.filter((t) => t.id !== id); }),

    success: (msg) => get().addToast('success', msg),
    error:   (msg) => get().addToast('error',   msg),
    info:    (msg) => get().addToast('info',     msg),
    warning: (msg) => get().addToast('warning',  msg),

    openModal: (id, data = {}) =>
      set((s) => { s.modalId = id; s.modalData = data; }),

    closeModal: () =>
      set((s) => { s.modalId = null; s.modalData = {}; }),

    toggleSidebar: () =>
      set((s) => { s.sidebarOpen = !s.sidebarOpen; }),

    closeSidebar: () =>
      set((s) => { s.sidebarOpen = false; }),
  })),
);