import { useQuery } from '@tanstack/react-query';
import { ApiError, apiRequest } from '@/api/client';
import type { ProductDetailResponse } from '@/api/types';

export function fetchProductBySlug(slug: string): Promise<ProductDetailResponse> {
  return apiRequest<ProductDetailResponse>(`/products/${encodeURIComponent(slug)}`);
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => fetchProductBySlug(slug!),
    enabled: Boolean(slug),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
