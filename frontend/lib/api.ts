const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      message = Array.isArray(body.message) ? body.message.join(', ') : body.message || message;
    } catch {
      // response had no JSON body
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export interface AuthResponse {
  accessToken: string;
  user: { id: string; name: string; email: string };
}

export interface Investment {
  id: string;
  investmentName: string;
  investmentType: string;
  investedAmount: number;
  currentValue: number;
  purchaseDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedInvestments {
  data: Investment[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface PortfolioSummary {
  totalInvested: number;
  currentValue: number;
  profit: number;
  profitPercentage: number;
}

export const api = {
  register: (name: string, email: string, password: string) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getInvestments: (params: { page?: number; limit?: number; search?: string } = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search) query.set('search', params.search);
    const qs = query.toString();
    return request<PaginatedInvestments>(`/investments${qs ? `?${qs}` : ''}`);
  },

  createInvestment: (payload: Omit<Investment, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<Investment>('/investments', { method: 'POST', body: JSON.stringify(payload) }),

  updateInvestment: (id: string, payload: Partial<Omit<Investment, 'id' | 'createdAt' | 'updatedAt'>>) =>
    request<Investment>(`/investments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  deleteInvestment: (id: string) => request<void>(`/investments/${id}`, { method: 'DELETE' }),

  getPortfolioSummary: () => request<PortfolioSummary>('/portfolio/summary'),
};
