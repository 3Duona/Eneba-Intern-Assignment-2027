import { ApiError, apiRequest } from '@/api/client';
import type {
  CartItemProblem,
  CheckoutConflictItem,
  CheckoutRequestPayload,
  OrderDetailResponse,
} from '@/api/types';

const VALID_PROBLEMS = new Set<CartItemProblem>(['not_found', 'inactive', 'out_of_stock']);

export function submitCheckout(payload: CheckoutRequestPayload): Promise<OrderDetailResponse> {
  return apiRequest<OrderDetailResponse>('/checkout', {
    method: 'POST',
    body: payload,
  });
}

export function extractCheckoutConflictItems(error: ApiError): CheckoutConflictItem[] {
  if (!error.rawPayload || typeof error.rawPayload !== 'object') {
    return [];
  }

  const errors = (error.rawPayload as { errors?: unknown }).errors;
  if (!errors || typeof errors !== 'object') {
    return [];
  }

  const items = (errors as { items?: unknown }).items;
  if (!Array.isArray(items)) {
    return [];
  }

  const result: CheckoutConflictItem[] = [];
  for (const entry of items) {
    if (!entry || typeof entry !== 'object') {
      continue;
    }

    const offerId = (entry as { offer_id?: unknown }).offer_id;
    const problem = (entry as { problem?: unknown }).problem;

    if (
      typeof offerId === 'number' &&
      Number.isInteger(offerId) &&
      typeof problem === 'string' &&
      VALID_PROBLEMS.has(problem as CartItemProblem)
    ) {
      result.push({
        offer_id: offerId,
        problem: problem as CartItemProblem,
      });
    }
  }

  return result;
}

export function extractDeclinedOrderId(error: ApiError): number | null {
  if (!error.data || typeof error.data !== 'object') {
    return null;
  }

  const orderId = (error.data as { order_id?: unknown }).order_id;
  return typeof orderId === 'number' && Number.isInteger(orderId) ? orderId : null;
}
