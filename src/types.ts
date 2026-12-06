export interface AdminUser {
  id: number;
  email: string;
  name: string;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string;
  sortOrder: number;
  productCount: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPercent: number;
  finalPrice: number;
  stock: number;
  imageUrl: string;
  collectionId: number;
  collectionName: string;
  beadSize: 'MINI' | 'MIDI';
  productType: 'FIGURE' | 'DIY_KIT' | 'PACK';
  giftAudience: 'KIDS' | 'ADULTS' | 'ALL';
  dimensions: string;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'PENDIENTE'
  | 'CONFIRMADO'
  | 'EN_PREPARACION'
  | 'ENVIADO'
  | 'ENTREGADO'
  | 'CANCELADO';

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  beadSize: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  notes: string;
  subtotal: number;
  discountTotal: number;
  total: number;
  status: OrderStatus;
  stockRestored: boolean;
  whatsappMessage: string;
  createdAt: string;
  items: OrderItem[];
}

export interface DashboardData {
  kpis: {
    totalRevenue: number;
    pendingOrders: number;
    completedOrders: number;
    totalOrders: number;
    totalProducts: number;
    activeProducts: number;
    lowStockCount: number;
  };
  lowStockProducts: Array<{
    id: number;
    name: string;
    slug: string;
    stock: number;
    imageUrl: string;
    beadSize: string;
  }>;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
  }>;
  topProducts: Array<{
    productName: string;
    unitsSold: number;
    revenue: number;
  }>;
  statusCounts: Array<{ status: OrderStatus; count: number }>;
}

export interface StoreSettings {
  store_name: string;
  store_tagline: string;
  currency_code: string;
  currency_symbol: string;
  whatsapp_number: string;
  whatsapp_display: string;
  whatsapp_greeting: string;
  promo_title: string;
  promo_description: string;
}
