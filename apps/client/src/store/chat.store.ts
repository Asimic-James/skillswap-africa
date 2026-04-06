import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Message } from '../types';

interface ChatState {
  // ── State ────────────────────────────────────
  conversations:  Record<string, Message[]>;  // jobId → messages[]
  activeJobId:    string | null;
  typingJobIds:   string[];
  unreadCounts:   Record<string, number>;      // jobId → count
  isSending:      boolean;

  // ── Actions ──────────────────────────────────
  setActiveJob:   (jobId: string | null) => void;
  setMessages:    (jobId: string, messages: Message[]) => void;
  addMessage:     (jobId: string, message: Message) => void;
  setTyping:      (jobId: string, isTyping: boolean) => void;
  markRead:       (jobId: string) => void;
  markAllRead:    () => void;
  setSending:     (v: boolean) => void;

  // ── Selectors (computed) ─────────────────────
  getMessages:    (jobId: string) => Message[];
  getTotalUnread: () => number;
}

export const useChatStore = create<ChatState>()(
  immer((set, get) => ({
    conversations: {},
    activeJobId:   null,
    typingJobIds:  [],
    unreadCounts:  {},
    isSending:     false,

    setActiveJob: (jobId) =>
      set((s) => {
        s.activeJobId = jobId;
        if (jobId) s.unreadCounts[jobId] = 0;
      }),

    setMessages: (jobId, messages) =>
      set((s) => { s.conversations[jobId] = messages; }),

    addMessage: (jobId, message) =>
      set((s) => {
        if (!s.conversations[jobId]) s.conversations[jobId] = [];
        // Avoid duplicate (optimistic update conflict)
        const exists = s.conversations[jobId].some((m) => m.id === message.id);
        if (!exists) s.conversations[jobId].push(message);

        // Increment unread if not the active conversation
        if (jobId !== s.activeJobId) {
          s.unreadCounts[jobId] = (s.unreadCounts[jobId] ?? 0) + 1;
        }
      }),

    setTyping: (jobId, isTyping) =>
      set((s) => {
        if (isTyping) {
          if (!s.typingJobIds.includes(jobId)) s.typingJobIds.push(jobId);
        } else {
          s.typingJobIds = s.typingJobIds.filter((id) => id !== jobId);
        }
      }),

    markRead: (jobId) =>
      set((s) => { s.unreadCounts[jobId] = 0; }),

    markAllRead: () =>
      set((s) => {
        Object.keys(s.unreadCounts).forEach((k) => { s.unreadCounts[k] = 0; });
      }),

    setSending: (v) => set((s) => { s.isSending = v; }),

    getMessages: (jobId) => get().conversations[jobId] ?? [],

    getTotalUnread: () =>
      Object.values(get().unreadCounts).reduce((sum, n) => sum + n, 0),
  })),
);