import { useUIStore } from '../store/ui.store';

/**
 * Convenience hook — use this in components instead of useUIStore directly.
 * Provides typed toast helpers and the current toasts list for rendering.
 */
export function useToast() {
  const { toasts, success, error, info, warning, removeToast } = useUIStore();
  return { toasts, success, error, info, warning, removeToast };
}