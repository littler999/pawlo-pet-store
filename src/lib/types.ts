export interface ProductVariant {
  name: string;
  colorHex: string;
  sku: string;
  stock: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  priceCents: number;
  compareAtCents: number | null;
  category: string;
  imageUrl: string;
  gallery: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
  stock: number;
  featured: boolean;
  badge: string | null;
  active: boolean;
  ratingAvg: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  title: string;
  body: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export type PromoType = "percent" | "fixed" | "free_shipping";

export interface PromoCode {
  id: string;
  code: string;
  type: PromoType;
  value: number; // percent (e.g. 10) or cents (e.g. 2000) or 0 for free_shipping
  minOrderCents: number;
  description: string;
  active: boolean;
  usageCount: number;
  createdAt: string;
}

export interface StoreSettings {
  brandName: string;
  announcementText: string;
  freeShippingThresholdCents: number;
  standardShippingCents: number;
  supportEmail: string;
}

export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  variantName: string;
  priceCents: number;
  imageUrl: string;
  quantity: number;
}

export interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantName: string;
  unitPriceCents: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingAddress;
  currency: string;
  subtotalCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
  promoCode: string | null;
  status: OrderStatus;
  paymentMethod: string;
  createdAt: string;
  items: OrderItem[];
}

export type CurrencyCode = "USD" | "EUR" | "GBP";

export interface AnalyticsSnapshot {
  totalRevenueCents: number;
  orderCount: number;
  averageOrderValueCents: number;
  activeProducts: number;
  lowStockCount: number;
  subscriberCount: number;
  reviewCount: number;
  revenueByCategory: { category: string; revenueCents: number; units: number }[];
  dailyRevenue: { date: string; revenueCents: number; orders: number }[];
}
