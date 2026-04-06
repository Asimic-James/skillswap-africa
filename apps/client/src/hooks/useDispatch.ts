import { useEffect } from 'react';
import { useDispatchStore } from '../store/dispatch.store';
import { useAuthStore } from '../store/auth.store';
import { useUIStore } from '../store/ui.store';
import { socketOn, socketEmit } from '../lib/socket';
import { useMakeOffer } from './useJobs';

// ─── Live dispatch hook ──────────────────────────────────────────────────────
export function useDispatch(jobId?: string) {
  const { activeRole } = useAuthStore();
  const { info }       = useUIStore();
  const {
    offers, onlineCount, selectedOfferId, isPosting, newJobAlerts,
    addOffer, removeOffer, clearOffers, selectOffer,
    setOnlineCount, setPosting, addJobAlert, clearJobAlerts,
  } = useDispatchStore();

  // Subscribe to socket events
  useEffect(() => {
    // Client: incoming offer from a provider
    const offOffer = socketOn.offerReceived((e) => {
      if (!jobId || e.offer.jobId === jobId) {
        addOffer(e.offer);
        info(`New offer: ₦${e.offer.price.toLocaleString()} from ${e.offer.provider.name}`);
      }
    });

    // Provider: new job alert
    const offNewJob = socketOn.newJob((e) => {
      addJobAlert({ jobId: e.jobId, title: e.title, postedAt: e.postedAt });
      info(`⚡ New job near you: ${e.title}`);
    });

    // Both: online provider count
    const offCount = socketOn.onlineCount((e) => {
      setOnlineCount(e.count);
    });

    // Request current count on mount
    socketEmit.requestOnlineCount();

    return () => { offOffer(); offNewJob(); offCount(); };
  }, [jobId, addOffer, addJobAlert, setOnlineCount, info]);

  // Offer mutation (provider making an offer on a dispatch job)
  const makeOfferMutation = useMakeOffer(jobId ?? '');

  const submitOffer = (price: number, message: string, eta: string) => {
    if (!jobId) return;
    makeOfferMutation.mutate({ price, message, eta });
    // Also emit via socket for real-time delivery
    socketEmit.sendOffer({ jobId, price, message, eta });
  };

  return {
    // State
    offers,
    onlineCount,
    selectedOfferId,
    isPosting,
    newJobAlerts,
    isProvider: activeRole === 'provider',

    // Actions
    selectOffer,
    clearOffers,
    clearJobAlerts,
    setPosting,
    submitOffer,

    // Mutation
    isSubmittingOffer: makeOfferMutation.isPending,
  };
}