export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  data: {
    user: User;
    token: string;
  };
}

export interface UserResponse {
  data: User;
}

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string[]>;
  data?: unknown;
}

export interface Money {
  amount_cents: number;
  currency: string;
}

export interface Platform {
  slug: string;
  name: string;
}

export interface Category {
  slug: string;
  name: string;
}

export interface Seller {
  id: number;
  name: string;
}

export interface ProductSummary {
  id: number;
  slug: string;
  title: string;
  platform: Platform;
  image_url: string | null;
  lowest_price: Money | null;
  lowest_offer_id: number | null;
  list_price: Money;
  discount_percent: number | null;
  in_stock: boolean;
}

export interface Offer {
  id: number;
  seller: Seller;
  price: Money;
  region: string;
  in_stock: boolean;
}

export interface ProductDetail {
  id: number;
  slug: string;
  title: string;
  description: string;
  image_url: string | null;
  platform: Platform;
  category: Category;
  list_price: Money;
  offers: Offer[];
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface FiltersResponse {
  data: {
    platforms: Platform[];
    categories: Category[];
    price_range: {
      min_cents: number;
      max_cents: number;
    };
  };
}

export interface ProductDetailResponse {
  data: ProductDetail;
}

export interface HomepageSection {
  key: string;
  type: string;
  title: string;
}

export interface HomeLayoutResponse {
  data: HomepageSection[];
}

export interface BannerItem {
  id: number;
  title: string;
  subtitle: string | null;
  image_url: string;
  cta_label: string;
  product_slug: string | null;
}

export interface BannerBlockResponse {
  data: BannerItem[];
}

export interface ProductListResponse {
  data: ProductSummary[];
}

export type CartItemProblem = 'not_found' | 'inactive' | 'out_of_stock';

export interface CartPreviewItem {
  offer_id: number;
  product_slug: string | null;
  product_title: string | null;
  image_url: string | null;
  platform: string | null;
  seller_name: string | null;
  region: string | null;
  price: Money | null;
  available: boolean;
  problem: CartItemProblem | null;
}

export interface CartPreviewResponse {
  data: {
    items: CartPreviewItem[];
    total: Money;
  };
}

export type PaymentMethodToken = 'tok_test_success' | 'tok_test_decline';

export interface CheckoutRequestPayload {
  offer_ids: number[];
  payment_method_token: PaymentMethodToken;
  checkout_token: string;
}

export interface CheckoutConflictItem {
  offer_id: number;
  problem: CartItemProblem;
}

export interface OrderItemDetail {
  product_title: string;
  product_slug: string | null;
  platform: string;
  region: string;
  seller_name: string;
  price: Money;
  digital_key: string | null;
}

export type OrderStatus = 'paid' | 'failed';

export interface OrderSummary {
  id: number;
  status: OrderStatus;
  total: Money;
  item_count: number;
  created_at: string;
}

export interface OrderDetail {
  id: number;
  status: OrderStatus;
  total: Money;
  paid_at: string | null;
  created_at: string;
  items: OrderItemDetail[];
}

export interface OrderDetailResponse {
  data: OrderDetail;
}
