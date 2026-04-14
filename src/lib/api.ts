import { formatPrice, formatDateTime, formatDate } from "./utils";
import { 
  DEFAULT_PAGE_SIZE, 
  LOW_STOCK_THRESHOLD, 
  FREE_SHIPPING_THRESHOLD 
} from "./constants";

export { formatPrice, formatDateTime, formatDate };
export { DEFAULT_PAGE_SIZE, LOW_STOCK_THRESHOLD, FREE_SHIPPING_THRESHOLD };

async function handleFetchResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = `Error: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorMessage;
    } catch {
      // Si la respuesta no es JSON, mantenemos el status y obtenemos texto si se puede
      const textError = await response.text().catch(() => "");
      errorMessage = textError || errorMessage;
    }
    throw new Error(errorMessage);
  }
  return response.json() as Promise<T>;
}

export const api = {
  async get<T>(url: string): Promise<T> {
    const res = await fetch(url);
    return handleFetchResponse<T>(res);
  },

  async post<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return handleFetchResponse<T>(res);
  },

  async put<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return handleFetchResponse<T>(res);
  },

  async delete<T>(url: string): Promise<T> {
    const res = await fetch(url, { method: "DELETE" });
    return handleFetchResponse<T>(res);
  },
};

export const adminApi = {
  products: {
    list: (params?: { search?: string; categoryId?: string; limit?: number; offset?: number }) => 
      api.get(`/api/admin/products?${new URLSearchParams(params as Record<string, string>)}`),
    get: (id: string) => api.get(`/api/admin/products?id=${id}`),
    create: (data: unknown) => api.post("/api/admin/products", data),
    update: (id: string, data: unknown) => api.put(`/api/admin/products?id=${id}`, data),
    delete: (id: string) => api.delete(`/api/admin/products?id=${id}`),
  },
  orders: {
    list: (params?: { status?: string; limit?: number; offset?: number }) =>
      api.get(`/api/admin/orders?${new URLSearchParams(params as Record<string, string>)}`),
    get: (id: string) => api.get(`/api/admin/orders?id=${id}`),
    updateStatus: (id: string, status: string) => api.put(`/api/admin/orders?id=${id}`, { status }),
    delete: (id: string) => api.delete(`/api/admin/orders?id=${id}`),
  },
  users: {
    list: (params?: { search?: string; role?: string; limit?: number; offset?: number }) =>
      api.get(`/api/admin/users?${new URLSearchParams(params as Record<string, string>)}`),
    get: (id: string) => api.get(`/api/admin/users?id=${id}`),
    update: (id: string, data: unknown) => api.put(`/api/admin/users?id=${id}`, data),
    delete: (id: string) => api.delete(`/api/admin/users?id=${id}`),
  },
  analytics: {
    get: (period?: number) => api.get(`/api/admin/analytics?period=${period || 30}`),
  },
};

export function buildQueryString(params: Record<string, string | number | undefined>): string {
  const filtered = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => [k, String(v)]);
  return new URLSearchParams(filtered).toString();
}