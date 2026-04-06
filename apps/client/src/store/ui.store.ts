import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string; type: ToastType; message: string;
}

interface UIState {
  toasts:       Toast[];
  sidebarOpen:  boolean;
  addToast:     (type: ToastType, message: string) => void;
  removeToast:  (id: string) => void;
  toggleSidebar:() => void;
}

export const useUIStore = create<UIState>()(
  immer((set) => ({
    toasts: [], sidebarOpen: false,

    addToast: (type, message) =>
      set((s) => {
        const id = crypto.randomUUID();
        s.toasts.push({ id, type, message });
        // auto-remove after 3.5 seconds
        setTimeout(() => useUIStore.getState().removeToast(id), 3500);
      }),

    removeToast: (id) =>
      set((s) => { s.toasts = s.toasts.filter(t => t.id !== id); }),

    toggleSidebar: () =>
      set((s) => { s.sidebarOpen = !s.sidebarOpen; }),
  }))
);