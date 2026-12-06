import type {
  AdminUser,
  Collection,
  DashboardData,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');
export const STORE_URL = (import.meta.env.VITE_STORE_URL || 'http://localhost:3000').replace(/\/$/, '');
const TOKEN_KEY = 'beadi_admin_token_v1';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function formatPEN(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Error ${res.status}`);
  }
  return data as T;
}

export function loginAdmin(email: string, password: string): Promise<{ token: string; admin: AdminUser }> {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function fetchMe(): Promise<{ admin: AdminUser }> {
  return request('/api/auth/me');
}

export function fetchDashboard(): Promise<DashboardData> {
  return request('/api/admin/dashboard');
}

export function fetchAdminProducts(params?: { q?: string; collectionId?: string; active?: string }): Promise<Product[]> {
  const sp = new URLSearchParams();
  if (params?.q) sp.set('q', params.q);
  if (params?.collectionId) sp.set('collectionId', params.collectionId);
  if (params?.active) sp.set('active', params.active);
  const qs = sp.toString();
  return request(`/api/admin/products${qs ? `?${qs}` : ''}`);
}

export function createAdminProduct(payload: Record<string, unknown>): Promise<Product> {
  return request('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminProduct(id: number, payload: Record<string, unknown>): Promise<Product> {
  return request(`/api/admin/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function toggleAdminProduct(id: number): Promise<{ id: number; isActive: boolean }> {
  return request(`/api/admin/products/${id}/toggle`, { method: 'PATCH' });
}

export function deleteAdminProduct(id: number): Promise<{ deleted: boolean }> {
  return request(`/api/admin/products/${id}`, { method: 'DELETE' });
}

export function uploadAdminImage(file: File): Promise<{ url: string; filename: string }> {
  const form = new FormData();
  form.append('image', file);
  return request('/api/admin/upload', {
    method: 'POST',
    body: form,
  });
}

export function fetchAdminCollections(): Promise<Collection[]> {
  return request('/api/admin/collections');
}

export function createAdminCollection(payload: Record<string, unknown>): Promise<Collection> {
  return request('/api/admin/collections', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminCollection(id: number, payload: Record<string, unknown>): Promise<Collection> {
  return request(`/api/admin/collections/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminCollection(id: number): Promise<{ deleted: boolean }> {
  return request(`/api/admin/collections/${id}`, { method: 'DELETE' });
}

export function fetchAdminOrders(params?: { status?: string; q?: string }): Promise<Order[]> {
  const sp = new URLSearchParams();
  if (params?.status) sp.set('status', params.status);
  if (params?.q) sp.set('q', params.q);
  const qs = sp.toString();
  return request(`/api/admin/orders${qs ? `?${qs}` : ''}`);
}

export function updateOrderStatus(
  id: number,
  status: OrderStatus,
  restoreStock = false
): Promise<{ id: number; status: OrderStatus; stockRestored: boolean }> {
  return request(`/api/admin/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, restoreStock }),
  });
}

export function fetchAdminSettings(): Promise<StoreSettings> {
  return request('/api/admin/settings');
}

export function updateAdminSettings(payload: StoreSettings): Promise<StoreSettings> {
  return request('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
