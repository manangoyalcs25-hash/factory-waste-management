export interface KpiData {
  totalWasteManaged: string;
  materialReused: string;
  reuseRate: string;
  co2Impact: string;
  activePartners: number;
  totalOrders: number;
  inventoryCount: number;
}

export interface TrendItem {
  month: string;
  waste: number;
  reused: number;
}

export interface IndustryBreakdownItem {
  name: string;
  value: number;
  color: string;
}

export interface OrderItem {
  id: string;
  orderNumber: string;
  materialName: string;
  quantity: number;
  unit: string;
  status: string;
  deliveryDate?: string | null;
  totalPrice: number;
  buyer?: { id: string; name: string };
  seller?: { id: string; name: string };
}

export interface CompanyItem {
  id: string;
  name: string;
  type: string;
  industry: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  verified: boolean;
}

export interface InventoryItem {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  status: string;
  company?: { id: string; name: string; industry: string };
}

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '') || '/api';

export const api = {
  async getMetrics(): Promise<{ kpi: KpiData; trend: TrendItem[]; industryBreakdown: IndustryBreakdownItem[] }> {
    const res = await fetch(`${API_BASE}/analytics/metrics`);
    if (!res.ok) throw new Error('Failed to fetch analytics metrics');
    const json = await res.json();
    return json.data;
  },

  async getCompanies(): Promise<CompanyItem[]> {
    const res = await fetch(`${API_BASE}/companies`);
    if (!res.ok) throw new Error('Failed to fetch companies');
    const json = await res.json();
    return json.data;
  },

  async addCompany(data: { name: string; type: string; industry: string; address?: string | null; phone?: string | null; email?: string | null; verified?: boolean }): Promise<CompanyItem> {
    const res = await fetch(`${API_BASE}/companies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to add company');
    const json = await res.json();
    return json.data;
  },

  async deleteCompany(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/companies/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete company');
  },

  async getInventory(): Promise<InventoryItem[]> {
    const res = await fetch(`${API_BASE}/inventory`);
    if (!res.ok) throw new Error('Failed to fetch inventory');
    const json = await res.json();
    return json.data;
  },

  async addInventory(data: { title: string; category: string; quantity: number; unit: string; pricePerUnit: number; description?: string | null }): Promise<InventoryItem> {
    const res = await fetch(`${API_BASE}/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to add inventory item');
    const json = await res.json();
    return json.data;
  },

  async deleteInventory(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/inventory/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete inventory item');
  },

  async getOrders(): Promise<OrderItem[]> {
    const res = await fetch(`${API_BASE}/orders`);
    if (!res.ok) throw new Error('Failed to fetch orders');
    const json = await res.json();
    return json.data;
  },

  async createOrder(data: { materialName: string; quantity: number; unit?: string; totalPrice?: number; deliveryDate?: string }): Promise<OrderItem> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create order');
    const json = await res.json();
    return json.data;
  },

  async updateOrderStatus(id: string, status: string): Promise<void> {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('Failed to update order status');
  },

  async deleteOrder(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/orders/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete order');
  },

  async login(email: string, password: string): Promise<{ token: string; user: any }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  async register(data: { email: string; password: string; name: string; role?: string; companyName?: string; industry?: string }): Promise<{ token: string; user: any }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Registration failed');
    return res.json();
  }
};
