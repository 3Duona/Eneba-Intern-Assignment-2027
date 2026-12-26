import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/api/client';
import type { FiltersResponse, PaginatedResponse, ProductSummary } from '@/api/types';

export interface ProductQueryParams {
  q?: string;
  platform?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  sort?: string;
  page?: number;
  per_page?: number;
}

export function fetchProducts(params: ProductQueryParams): Promise<PaginatedResponse<ProductSummary>> {
  const search = new URLSearchParams();

  if (params.q) search.set('q', params.q);
  if (params.platform) search.set('platform', params.platform);
  if (params.category) search.set('category', params.category);
  if (params.min_price !== undefined) search.set('min_price', String(params.min_price));
  if (params.max_price !== undefined) search.set('max_price', String(params.max_price));
  if (params.sort) search.set('sort', params.sort);
  if (params.page && params.page > 1) search.set('page', String(params.page));
  if (params.per_page) search.set('per_page', String(params.per_page));

  const qs = search.toString();
  return apiRequest<PaginatedResponse<ProductSummary>>(qs ? `/products?${qs}` : '/products');
}

export function fetchFilters(): Promise<FiltersResponse> {
  return apiRequest<FiltersResponse>('/filters');
}

export function useProducts(params: ProductQueryParams) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => fetchProducts(params),
    placeholderData: keepPreviousData,
  });
}

export function useFilters() {
  return useQuery({
    queryKey: ['filters'],
    queryFn: fetchFilters,
    staleTime: 5 * 60 * 1000,
  });
}
