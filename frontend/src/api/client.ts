export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export interface User {
  id: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface Profile {
  id?: string;
  user_id?: string;
  full_name: string;
  age?: number | null;
  country?: string;
  province?: string | null;
  city?: string | null;
  institution?: string | null;
  education_level?: string | null;
  field_of_study?: string | null;
  graduation_year?: number | null;
  cgpa?: number | string | null;
  skills?: string[];
  interests?: string[];
  preferred_language: 'en' | 'ur' | 'ps';
  monthly_household_income?: number | null;
  email?: string;
  created_at?: string;
  updated_at?: string;
}

export class ApiError extends Error {
  status: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(status: number, message: string, errors?: Array<{ field: string; message: string }>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem('accessai_token');
}

export function setStoredToken(token: string): void {
  localStorage.setItem('accessai_token', token);
}

export function removeStoredToken(): void {
  localStorage.removeItem('accessai_token');
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown network failure';
    throw new ApiError(0, `Network error: ${errorMsg}. Is the backend running?`);
  }

  if (response.status === 204) {
    return {} as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    let message = 'An error occurred';
    if (data && typeof data === 'object') {
      if (typeof data.detail === 'string') {
        message = data.detail;
      } else if (Array.isArray(data.detail)) {
        message = data.detail.map((d: { msg?: string; loc?: string[] }) => d.msg || 'Invalid field').join(', ');
      } else if (data.errors && Array.isArray(data.errors)) {
        message = data.errors.map((e: { message?: string }) => e.message).join(', ');
      }
    }
    throw new ApiError(response.status, message, data?.errors);
  }

  return data as T;
}

// Authentication API methods
export const authApi = {
  async register(payload: { email: string; password: string; full_name?: string; preferred_language?: 'en' | 'ur' | 'ps' }): Promise<User> {
    return apiFetch<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async login(payload: { email: string; password: string }): Promise<{ access_token: string; token_type: string; expires_in: number }> {
    const data = await apiFetch<{ access_token: string; token_type: string; expires_in: number }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.access_token);
    return data;
  },

  async getMe(): Promise<User> {
    return apiFetch<User>('/auth/me');
  },

  async logout(): Promise<void> {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      removeStoredToken();
    }
  },
};

// Profile API methods
export const profileApi = {
  async getMyProfile(): Promise<Profile> {
    return apiFetch<Profile>('/users/me/profile');
  },

  async createMyProfile(profile: Partial<Profile>): Promise<Profile> {
    return apiFetch<Profile>('/users/me/profile', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  },

  async updateMyProfile(profile: Partial<Profile>): Promise<Profile> {
    return apiFetch<Profile>('/users/me/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },
};
