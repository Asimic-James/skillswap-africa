import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Offer } from '../types';

interface DispatchState {
  // ── State ────────────────────────────────────
  activeJobId:     string | null;
  offers:          Offer[];
  onlineCount:     number;
  selectedOfferId: string | null;
  isPosting:       boolean;
  newJobAlerts:    { jobId: string; title: string; postedAt: string }[];

  // ── Actions ──────────────────────────────────
  setActiveJob:    (jobId: string | null) => void;
  addOffer:        (offer: Offer) => void;
  removeOffer:     (offerId: string) => void;
  clearOffers:     () => void;
  selectOffer:     (offerId: string | null) => void;
  setOnlineCount:  (count: number) => void;
  setPosting:      (v: boolean) => void;
  addJobAlert:     (alert: { jobId: string; title: string; postedAt: string }) => void;
  clearJobAlerts:  () => void;
}

export const useDispatchStore = create<DispatchState>()(
  immer((set) => ({
    activeJobId:     null,
    offers:          [],
    onlineCount:     0,
    selectedOfferId: null,
    isPosting:       false,
    newJobAlerts:    [],

    setActiveJob:   (jobId) => set((s) => { s.activeJobId = jobId; }),

    addOffer: (offer) =>
      set((s) => {
        // Avoid duplicates
        const exists = s.offers.some((o) => o.id === offer.id);
        if (!exists) s.offers.unshift(offer);
      }),

    removeOffer: (offerId) =>
      set((s) => { s.offers = s.offers.filter((o) => o.id !== offerId); }),

    clearOffers: () => set((s) => { s.offers = []; }),

    selectOffer: (offerId) => set((s) => { s.selectedOfferId = offerId; }),

    setOnlineCount: (count) => set((s) => { s.onlineCount = count; }),

    setPosting: (v) => set((s) => { s.isPosting = v; }),

    addJobAlert: (alert) =>
      set((s) => {
        s.newJobAlerts.unshift(alert);
        // Keep last 20
        if (s.newJobAlerts.length > 20) s.newJobAlerts.pop();
      }),

    clearJobAlerts: () => set((s) => { s.newJobAlerts = []; }),
  })),
);