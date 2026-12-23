import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/api/client';
import type {
  BannerBlockResponse,
  HomeLayoutResponse,
  ProductListResponse,
} from '@/api/types';

export function fetchHomeLayout(): Promise<HomeLayoutResponse> {
  return apiRequest<HomeLayoutResponse>('/home');
}

export function fetchBannerBlock(key: string): Promise<BannerBlockResponse> {
  return apiRequest<BannerBlockResponse>(`/home/${encodeURIComponent(key)}`);
}

export function fetchProductCarouselBlock(key: string): Promise<ProductListResponse> {
  return apiRequest<ProductListResponse>(`/home/${encodeURIComponent(key)}`);
}

export function useHomeLayout() {
  return useQuery({
    queryKey: ['home', 'layout'],
    queryFn: fetchHomeLayout,
  });
}

export function useBannerBlock(key: string) {
  return useQuery({
    queryKey: ['home', 'banner', key],
    queryFn: () => fetchBannerBlock(key),
    enabled: key.length > 0,
  });
}

export function useProductCarouselBlock(key: string) {
  return useQuery({
    queryKey: ['home', 'carousel', key],
    queryFn: () => fetchProductCarouselBlock(key),
    enabled: key.length > 0,
  });
}
