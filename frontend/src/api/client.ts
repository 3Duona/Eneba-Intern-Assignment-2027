import type { ApiErrorPayload } from '@/api/types';
import { queryClient } from '@/lib/queryClient';
import { useAuthStore } from '@/stores/auth';

const rawBaseUrl = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:8000';
const API_BASE_URL = `${rawBaseUrl.replace(/\/+$/, '')}/api/v1`;

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;
  data?: unknown;
  rawPayload?: unknown;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string[]>,
    data?: unknown,
    rawPayload?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.data = data;
    this.rawPayload = rawPayload;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, headers: customHeaders, ...rest } = options;
  const token = useAuthStore.getState().token;

  const headers = new Headers(customHeaders);
  headers.set('Accept', 'application/json');

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let serializedBody: BodyInit | undefined;
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
    serializedBody = JSON.stringify(body);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...rest,
    headers,
    body: serializedBody,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: ApiErrorPayload | T | null = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = (await response.json()) as ApiErrorPayload | T;
  }

  if (!response.ok) {
    if (response.status === 401) {
      useAuthStore.getState().clearAuth();
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    }

    const errorPayload = (payload ?? {}) as ApiErrorPayload;
    throw new ApiError(
      response.status,
      errorPayload.message || `Request failed (${response.status})`,
      errorPayload.errors,
      errorPayload.data,
      payload
    );
  }

  return payload as T;
}
