import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ApiError, apiRequest } from '@/api/client';
import type { OrderDetailResponse, OrderSummary, PaginatedResponse } from '@/api/types';
import { useAuthStore } from '@/stores/auth';

export function useOrders(page: number) {
  const userId = useAuthStore((state) => state.user?.id ?? null);

  return useQuery({
    queryKey: ['orders', 'list', userId, page],
    queryFn: () =>
      apiRequest<PaginatedResponse<OrderSummary>>(`/orders?page=${page}&per_page=12`),
    placeholderData: keepPreviousData,
  });
}

export function useOrderDetail(id: string | undefined) {
  const userId = useAuthStore((state) => state.user?.id ?? null);

  return useQuery({
    queryKey: ['orders', 'detail', userId, id],
    queryFn: () => apiRequest<OrderDetailResponse>(`/orders/${id}`),
    enabled: Boolean(id),
    gcTime: 0,
    staleTime: 0,
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status === 404) && failureCount < 1,
  });
}
