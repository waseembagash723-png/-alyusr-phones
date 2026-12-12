export type Locale = 'ar' | 'en';

export type OrderStatus =
  | 'received'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface Product {
  id: string;
  sku: string;
  titleAr: string;
  titleEn: string;
  brandId: string;
  categoryId: string;
  subcategory?: string;
  price: number;
  oldPrice?: number;
  discountPercent?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  badge?: 'none' | 'new' | 'bestseller' | 'special';
  imageKey: string;
  gallery?: string[];
  colors?: string[];
  storages?: string[];
  rams?: string[];
  screenSize?: string;
  processor?: string;
  specsAr?: string[];
  specsEn?: string[];
  descriptionAr: string;
  descriptionEn: string;
  warrantyAr?: string;
  warrantyEn?: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isApple?: boolean;
  appleTab?: string;
  bestSellerTab?: string;
  smartphoneSegment?: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  iconName: string;
  imageKey?: string;
  order: number;
  active: boolean;
}

export interface Brand {
  id: string;
  name: string;
  taglineAr?: string;
  taglineEn?: string;
  order: number;
  active: boolean;
}

export interface Banner {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  badgeAr?: string;
  badgeEn?: string;
  priceText?: string;
  discountText?: string;
  ctaTextAr: string;
  ctaTextEn: string;
  linkUrl: string;
  imageKey: string;
  placement: 'hero' | 'special_offer';
  order: number;
  startDate?: string;
  endDate?: string;
  active: boolean;
}

export interface Branch {
  id: string;
  nameAr: string;
  nameEn: string;
  cityAr: string;
  cityEn: string;
  addressAr: string;
  addressEn: string;
  phone: string;
  hoursAr?: string;
  hoursEn?: string;
  lat?: number;
  lng?: number;
  active: boolean;
}

export interface FAQItem {
  id: string;
  category: 'shipping' | 'warranty' | 'installments' | 'general';
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  order: number;
  active: boolean;
}

export interface InstallmentPlan {
  id: string;
  providerNameAr: string;
  providerNameEn: string;
  months: number;
  interestPercent: number;
  minOrderAmount: number;
  notesAr?: string;
  notesEn?: string;
  active: boolean;
}

export interface Coupon {
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrder: number;
  active: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  titleAr: string;
  titleEn: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  selectedStorage?: string;
  selectedRam?: string;
  imageKey: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  noteAr: string;
  noteEn: string;
}

export interface OrderItemSummary {
  productId: string;
  titleAr: string;
  titleEn: string;
  price: number;
  quantity: number;
  selectedColor?: string;
  selectedStorage?: string;
  selectedRam?: string;
  imageKey: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress?: {
    country: string;
    governorate: string;
    city: string;
    area: string;
    street: string;
    notes?: string;
  };
  deliveryMethod: 'home' | 'branch';
  branchId?: string;
  paymentMethod: 'cod' | 'bank_transfer' | 'online_gateway';
  items: OrderItemSummary[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  timeline: OrderTimelineEntry[];
  trackingCode: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}

export interface ServiceTicket {
  id: string;
  type: 'support' | 'exchange' | 'corporate' | 'job' | 'gift_card';
  userId: string;
  name: string;
  email?: string;
  phone: string;
  subject: string;
  details: string;
  status: 'open' | 'in_review' | 'resolved';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  storeNameAr: string;
  storeNameEn: string;
  announcementAr: string;
  announcementEn: string;
  primaryColor: string;
  shippingFee: number;
  freeShippingThreshold: number;
  supportPhone: string;
  supportEmail: string;
  active: boolean;
}

export interface CMSPage {
  slug: string;
  titleAr: string;
  titleEn: string;
  contentAr: string;
  contentEn: string;
  active: boolean;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  country: string;
  governorate?: string;
  city: string;
  area?: string;
  street: string;
  notes?: string;
  isDefault: boolean;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone?: string;
  loyaltyPoints?: number;
}
