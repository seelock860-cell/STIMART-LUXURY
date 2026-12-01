export type PageView = 'home' | 'shop' | 'wholesale' | 'about' | 'contact' | 'admin';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export type DeliveryMethodId =
  | 'ph_same_day'
  | 'nationwide_express'
  | 'wholesale_cargo'
  | 'showroom_pickup';

export interface DeliveryMethodOption {
  id: DeliveryMethodId;
  label: string;
  eta: string;
  fee: number;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  sizes: string[];
  colors: string[];
  description: string;
  imageUrl: string;
  stock: number;
  featured: boolean;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  category: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  isWholesaleRate: boolean;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  city: string;
  state: string;
  deliveryMethod: DeliveryMethodId;
  deliveryLabel: string;
  deliveryFee: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  notes: string;
  createdAt: string;
}

export interface StoreSettings {
  whatsappNumber: string;
  businessEmail: string;
  locationLabel: string;
  website: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  inquiryType: 'contact' | 'wholesale';
  createdAt: string;
}

export interface AdminAuthStatus {
  mode: 'supabase' | 'local';
  hasConfiguredPasscode: boolean;
  requiresFirstRunSetup: boolean;
  authenticated: boolean;
  userEmail?: string;
}
