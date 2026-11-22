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
  district?: string | null;
  domicile?: string | null;
  institution?: string | null;
  education_level?: string | null;
  field_of_study?: string | null;
  graduation_year?: number | null;
  cgpa?: number | string | null;
  skills?: string[];
  interests?: string[];
  preferred_language: 'en' | 'ur' | 'ps';
  income_bracket?: 'below_40k' | '40k_to_80k' | 'above_80k' | 'prefer_not_to_say' | null;
  email?: string;
  created_at?: string;
  updated_at?: string;
}

export interface EligibilityRule {
  id?: string;
  rule_type: string;
  rule_value: Record<string, any>;
  verbatim_quote?: string | null;
  is_mandatory: boolean;
}

export interface OpportunitySource {
  id: string;
  organization_name: string;
  official_website: string;
  domain: string;
  source_type: string;
  trust_status: string;
  verification_notes?: string | null;
  last_checked_at?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface OpportunitySummary {
  id: string;
  title: string;
  organization: string;
  category: string;
  opportunity_type: string;
  short_description: string;
  province?: string | null;
  district?: string | null;
  funding_amount?: string | null;
  application_deadline: string;
  verification_status: string;
  is_active: boolean;
  created_at: string;
}

export interface OpportunityDetail extends OpportunitySummary {
  source_id?: string | null;
  full_description: string;
  eligible_countries: string[];
  domicile?: string | null;
  education_levels: string[];
  fields_of_study: string[];
  min_cgpa?: number | null;
  max_cgpa?: number | null;
  min_age?: number | null;
  max_age?: number | null;
  max_income?: number | null;
  income_bracket?: string | null;
  required_skills: string[];
  required_documents: string[];
  application_open_date?: string | null;
  official_application_url: string;
  official_source_url: string;
  source_publication_date?: string | null;
  rejection_reason?: string | null;
  last_verified_at?: string | null;
  rules_version: number;
  rules: EligibilityRule[];
  source?: OpportunitySource | null;
}

export interface PaginatedOpportunities {
  items: OpportunitySummary[];
  total_items: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface RuleEvaluationResult {
  rule_type: string;
  is_mandatory: boolean;
  passed: boolean;
  is_missing_data: boolean;
  reason: string;
  missing_field?: string | null;
  verbatim_quote?: string | null;
  evidence?: Record<string, any> | null;
}

export interface EligibilityReport {
  opportunity_id: string;
  user_id?: string | null;
  status: 'eligible' | 'potentially_eligible' | 'ineligible';
  summary: string;
  requirements_checked: number;
  requirements_passed: number;
  requirements_failed: number;
  requirements_missing: number;
  missing_information: string[];
  reasons: string[];
  rule_results: RuleEvaluationResult[];
  evaluation_timestamp: string;
  rules_version: number;
}

export interface SavedOpportunity {
  id: string;
  user_id: string;
  opportunity_id: string;
  saved_at: string;
  notes?: string | null;
  opportunity?: OpportunitySummary;
}

export interface ApplicationTracking {
  id: string;
  user_id: string;
  opportunity_id: string;
  status:
    | 'interested'
    | 'planning_to_apply'
    | 'application_started'
    | 'submitted'
    | 'under_review'
    | 'accepted'
    | 'rejected'
    | 'withdrawn';
  applied_at?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  opportunity?: OpportunitySummary;
}

export interface AdminAuditLog {
  id: string;
  admin_user_id: string;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, any>;
  created_at: string;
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

// ─── AUTHENTICATION API ───────────────────────────────────────────────────────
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

// ─── PROFILE API ──────────────────────────────────────────────────────────────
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

// ─── OPPORTUNITIES DISCOVERY API ─────────────────────────────────────────────
export const opportunitiesApi = {
  async search(params: {
    q?: string;
    category?: string;
    opportunity_type?: string;
    province?: string;
    sort_by?: string;
    page?: number;
    page_size?: number;
  } = {}): Promise<PaginatedOpportunities> {
    const sp = new URLSearchParams();
    if (params.q) sp.append('q', params.q);
    if (params.category && params.category !== 'all') sp.append('category', params.category);
    if (params.opportunity_type && params.opportunity_type !== 'all') sp.append('opportunity_type', params.opportunity_type);
    if (params.province && params.province !== 'all') sp.append('province', params.province);
    if (params.sort_by) sp.append('sort_by', params.sort_by);
    if (params.page) sp.append('page', String(params.page));
    if (params.page_size) sp.append('page_size', String(params.page_size));

    const qs = sp.toString();
    return apiFetch<PaginatedOpportunities>(`/opportunities${qs ? `?${qs}` : ''}`);
  },

  async getById(id: string): Promise<OpportunityDetail> {
    return apiFetch<OpportunityDetail>(`/opportunities/${id}`);
  },

  async getCategoryCounts(): Promise<Record<string, number>> {
    return apiFetch<Record<string, number>>('/opportunities/categories');
  },

  async evaluateEligibility(id: string, profileOverride?: Record<string, any>): Promise<EligibilityReport> {
    return apiFetch<EligibilityReport>(`/opportunities/${id}/evaluate-eligibility`, {
      method: 'POST',
      body: profileOverride ? JSON.stringify(profileOverride) : undefined,
    });
  },
};

// ─── BOOKMARKS / SAVED API ────────────────────────────────────────────────────
export const bookmarksApi = {
  async listSaved(): Promise<SavedOpportunity[]> {
    return apiFetch<SavedOpportunity[]>('/users/me/saved');
  },

  async save(
    arg: string | { opportunity_id: string; notes?: string },
    maybeNotes?: string
  ): Promise<SavedOpportunity> {
    const oppId = typeof arg === 'string' ? arg : arg.opportunity_id;
    const notes = typeof arg === 'string' ? maybeNotes : arg.notes;
    return apiFetch<SavedOpportunity>(`/users/me/saved/${oppId}`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
  },

  async remove(opportunityId: string): Promise<{ success: boolean; opportunity_id: string }> {
    return apiFetch<{ success: boolean; opportunity_id: string }>(`/users/me/saved/${opportunityId}`, {
      method: 'DELETE',
    });
  },

  async isSaved(opportunityId: string): Promise<{ saved: boolean; opportunity_id: string }> {
    return apiFetch<{ saved: boolean; opportunity_id: string }>(`/users/me/saved/${opportunityId}/status`);
  },
};

// ─── APPLICATIONS API ─────────────────────────────────────────────────────────
export const applicationsApi = {
  async list(): Promise<ApplicationTracking[]> {
    return apiFetch<ApplicationTracking[]>('/users/me/applications');
  },

  async track(
    arg: string | { opportunity_id: string; status?: string; applied_at?: string; notes?: string },
    payload: { status?: string; applied_at?: string; notes?: string } = {}
  ): Promise<ApplicationTracking> {
    const oppId = typeof arg === 'string' ? arg : arg.opportunity_id;
    const body = typeof arg === 'string' ? payload : {
      status: arg.status,
      applied_at: arg.applied_at,
      notes: arg.notes,
    };
    return apiFetch<ApplicationTracking>(`/users/me/applications/${oppId}`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async update(
    applicationId: string,
    payload: { status?: string; applied_at?: string; notes?: string }
  ): Promise<ApplicationTracking> {
    return apiFetch<ApplicationTracking>(`/users/me/applications/${applicationId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async delete(applicationId: string): Promise<{ success: boolean; application_id: string }> {
    return apiFetch<{ success: boolean; application_id: string }>(`/users/me/applications/${applicationId}`, {
      method: 'DELETE',
    });
  },
};

// ─── ADMIN API ───────────────────────────────────────────────────────────────
export const adminApi = {
  async listOpportunities(params: {
    status?: string;
    q?: string;
    page?: number;
    page_size?: number;
  } = {}): Promise<PaginatedOpportunities> {
    const sp = new URLSearchParams();
    if (params.status) sp.append('status', params.status);
    if (params.q) sp.append('q', params.q);
    if (params.page) sp.append('page', String(params.page));
    if (params.page_size) sp.append('page_size', String(params.page_size));

    const qs = sp.toString();
    return apiFetch<PaginatedOpportunities>(`/admin/opportunities${qs ? `?${qs}` : ''}`);
  },

  async createOpportunity(payload: Record<string, any>): Promise<OpportunityDetail> {
    return apiFetch<OpportunityDetail>('/admin/opportunities', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateOpportunity(id: string, payload: Record<string, any>): Promise<OpportunityDetail> {
    return apiFetch<OpportunityDetail>(`/admin/opportunities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async verifyOpportunity(
    id: string,
    action: { verification_status: 'verified' | 'rejected' | 'pending_review'; rejection_reason?: string; evidence_notes?: string }
  ): Promise<OpportunityDetail> {
    return apiFetch<OpportunityDetail>(`/admin/opportunities/${id}/verify`, {
      method: 'POST',
      body: JSON.stringify(action),
    });
  },

  async verify(
    id: string,
    payload: { trust_status?: string; verification_notes?: string } = {}
  ): Promise<OpportunityDetail> {
    return this.verifyOpportunity(id, {
      verification_status: 'verified',
      evidence_notes: payload.verification_notes || 'Verified by admin',
    });
  },

  async reject(
    id: string,
    payload: { reason?: string } = {}
  ): Promise<OpportunityDetail> {
    return this.verifyOpportunity(id, {
      verification_status: 'rejected',
      rejection_reason: payload.reason || 'Rejected by admin',
    });
  },

  async listSources(): Promise<OpportunitySource[]> {
    return apiFetch<OpportunitySource[]>('/admin/sources');
  },

  async createSource(payload: {
    organization_name: string;
    official_website: string;
    domain?: string;
    source_type?: string;
    trust_status?: string;
    verification_notes?: string;
  }): Promise<OpportunitySource> {
    return apiFetch<OpportunitySource>('/admin/sources', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getAuditLogs(limit: number = 20): Promise<AdminAuditLog[]> {
    return apiFetch<AdminAuditLog[]>(`/admin/opportunities/audit-logs/recent?limit=${limit}`);
  },
};

// ─── AI ASSISTANT API ────────────────────────────────────────────────────────
export const assistantApi = {
  async chat(payload: {
    message: string;
    language?: 'en' | 'ur' | 'ps';
    opportunity_id?: string;
  }): Promise<{ reply: string; grounded_records: Array<{ id: string; title: string }>; eligibility_report?: Record<string, any>; provider: string }> {
    return apiFetch('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
