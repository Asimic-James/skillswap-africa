import { useEffect } from 'react';
import { connectSocket, disconnectSocket, socketOn } from '../lib/socket';
import { useAuthStore } from '../store/auth.store';
import { useDispatchStore } from '../store/dispatch.store';
import { useChatStore } from '../store/chat.store';
import { useUIStore } from '../store/ui.store';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';

/**
 * Mount ONCE in AppShell — connects Socket.io and wires all global events
 * into Zustand stores. Never call this inside a page or feature component.
 */
export function useSocket() {
  const { user, accessToken }    = useAuthStore();
  const { addOffer, addJobAlert, setOnlineCount } = useDispatchStore();
  const { addMessage }           = useChatStore();
  const { info }                 = useUIStore();
  const qc                       = useQueryClient();

  useEffect(() => {
    if (!user || !accessToken) return;

    const socket = connectSocket(user.id, accessToken);

    // ── Dispatch: incoming offer ──────────────────────────────────────────
    const offOffer = socketOn.offerReceived((e) => {
      addOffer(e.offer);
      info(`New offer: ₦${e.offer.price.toLocaleString()} from ${e.offer.provider.name}`);
    });

    // ── Dispatch: new job (provider view) ─────────────────────────────────
    const offNewJob = socketOn.newJob((e) => {
      addJobAlert({ jobId: e.jobId, title: e.title, postedAt: e.postedAt });
      info(`⚡ New job near you: ${e.title}`);
    });

    // ── Dispatch: online provider count ───────────────────────────────────
    const offCount = socketOn.onlineCount((e) => {
      setOnlineCount(e.count);
    });

    // ── Chat: incoming message ────────────────────────────────────────────
    const offMsg = socketOn.chatMessage((e) => {
      addMessage(e.jobId, e.message);
      // Invalidate react-query cache for that conversation
      qc.invalidateQueries({ queryKey: queryKeys.messages(e.jobId) });
    });

    // ── Milestone: server-side status update ──────────────────────────────
    const offMs = socketOn.milestoneUpdate((e) => {
      qc.invalidateQueries({ queryKey: queryKeys.milestones(e.jobId) });
      qc.invalidateQueries({ queryKey: queryKeys.job(e.jobId) });
    });

    // ── Server push notification ──────────────────────────────────────────
    const offNotif = socketOn.notification((e) => {
      info(`${e.title}: ${e.body}`);
      qc.invalidateQueries({ queryKey: queryKeys.notifications() });
      qc.invalidateQueries({ queryKey: queryKeys.unreadCount() });
    });

    return () => {
      offOffer(); offNewJob(); offCount();
      offMsg(); offMs(); offNotif();
      disconnectSocket();
    };
  }, [user?.id, accessToken]);

  // Expose nothing — this hook is purely for side effects
}