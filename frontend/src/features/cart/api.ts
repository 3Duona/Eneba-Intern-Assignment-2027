import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/api/client';
import type { CartPreviewResponse } from '@/api/types';

export function fetchCartPreview(offerIds: number[]): Promise<CartPreviewResponse> {
  return apiRequest<CartPreviewResponse>('/cart/preview', {
    method: 'POST',
    body: { offer_ids: offerIds },
  });
}

export function useCartPreview(offerIds: number[]) {
  return useQuery({
    queryKey: ['cart', 'preview', offerIds],
    queryFn: () => fetchCartPreview(offerIds),
    enabled: offerIds.length > 0,
    staleTime: 30_000,
  });
}
