import type { PaymentMethodToken } from '@/api/types';

export const TEST_CARD_SUCCESS = '4242 4242 4242 4242';
export const TEST_CARD_DECLINE = '4000 0000 0000 0002';

const TEST_CARD_SUCCESS_DIGITS = '4242424242424242';
const TEST_CARD_DECLINE_DIGITS = '4000000000000002';

export interface CheckoutFormFields {
  cardholder: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

export type CheckoutFormErrors = Partial<Record<keyof CheckoutFormFields, string>>;

export type CheckoutFormValidationResult =
  | { valid: true; paymentMethodToken: PaymentMethodToken }
  | { valid: false; errors: CheckoutFormErrors };

export function createCheckoutToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCvc(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 4);
}

export function mapCardNumberToPaymentToken(cardNumber: string): PaymentMethodToken | null {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits === TEST_CARD_SUCCESS_DIGITS) {
    return 'tok_test_success';
  }
  if (digits === TEST_CARD_DECLINE_DIGITS) {
    return 'tok_test_decline';
  }
  return null;
}

export function validateCheckoutForm(fields: CheckoutFormFields): CheckoutFormValidationResult {
  const errors: CheckoutFormErrors = {};

  if (!fields.cardholder.trim()) {
    errors.cardholder = 'Enter a cardholder name.';
  }

  const token = mapCardNumberToPaymentToken(fields.cardNumber);
  if (!token) {
    errors.cardNumber = `Use test card ${TEST_CARD_SUCCESS} (success) or ${TEST_CARD_DECLINE} (decline).`;
  }

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(fields.expiry.trim())) {
    errors.expiry = 'Enter expiry as MM/YY.';
  }

  if (!/^\d{3,4}$/.test(fields.cvc.trim())) {
    errors.cvc = 'Enter a 3 or 4 digit CVC.';
  }

  if (Object.keys(errors).length > 0 || !token) {
    return { valid: false, errors };
  }

  return { valid: true, paymentMethodToken: token };
}
