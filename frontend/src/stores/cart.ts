import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_CART_ITEMS = 20;

export type AddOfferResult = 'added' | 'exists' | 'full';

interface CartState {
  offerIds: number[];
  addOffer: (offerId: number) => AddOfferResult;
  removeOffer: (offerId: number) => void;
  removeOffers: (offerIds: number[]) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      offerIds: [],
      addOffer: (offerId) => {
        const current = get().offerIds;
        if (current.includes(offerId)) {
          return 'exists';
        }
        if (current.length >= MAX_CART_ITEMS) {
          return 'full';
        }
        set({ offerIds: [...current, offerId] });
        return 'added';
      },
      removeOffer: (offerId) =>
        set((state) => ({
          offerIds: state.offerIds.filter((id) => id !== offerId),
        })),
      removeOffers: (offerIds) => {
        const toRemove = new Set(offerIds);
        set((state) => ({
          offerIds: state.offerIds.filter((id) => !toRemove.has(id)),
        }));
      },
      clearCart: () => set({ offerIds: [] }),
    }),
    {
      name: 'marketplace_cart',
    }
  )
);
