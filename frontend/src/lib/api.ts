import type { Customer } from "../types/customer.ts";

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message ?? 'Request failed');
  return data as T;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
}

export const api = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string) =>
    request<AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  customers: (params: Record<string, any>) => {
    const query = new URLSearchParams(params).toString()

    return request<{
      data: Customer[]
      meta: {
          page: number
          limit: number
          total: number
          totalPages: number
      }
    }>(`/api/v1/customers?${query}`)
  }
}
