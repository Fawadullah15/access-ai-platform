import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SearchPage } from '../pages/SearchPage';
import { OpportunityDetailsPage } from '../pages/OpportunityDetailsPage';
import { AuthProvider } from '../context/AuthContext';
import { opportunitiesApi, bookmarksApi, authApi } from '../api/client';

// Mock API methods
vi.mock('../api/client', async () => {
  const actual = await vi.importActual('../api/client');
  return {
    ...actual,
    authApi: {
      getMe: vi.fn(),
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    },
    opportunitiesApi: {
      search: vi.fn(),
      getById: vi.fn(),
      evaluateEligibility: vi.fn(),
    },
    bookmarksApi: {
      listSaved: vi.fn(),
      save: vi.fn(),
      remove: vi.fn(),
    },
    applicationsApi: {
      list: vi.fn(),
      track: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
});

describe('Phase 2 Opportunities & Eligibility Frontend Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders search results from live database API without mock banner', async () => {
    (authApi.getMe as any).mockRejectedValue(new Error('Unauthorized'));
    (opportunitiesApi.search as any).mockResolvedValue({
      items: [
        {
          id: 'opp-1',
          title: "PEEF Master's Level Scholarship Program",
          organization: 'Punjab Educational Endowment Fund (PEEF)',
          category: 'scholarship',
          opportunity_type: 'scholarship',
          short_description: 'Need and merit based scholarship for Punjab domicile students',
          province: 'Punjab',
          application_deadline: '2026-12-31',
          verification_status: 'verified',
          is_active: true,
          created_at: '2026-01-01T00:00:00Z',
        },
      ],
      total_items: 1,
      page: 1,
      page_size: 9,
      total_pages: 1,
    });
    (bookmarksApi.listSaved as any).mockResolvedValue([]);

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/search']}>
          <SearchPage />
        </MemoryRouter>
      </AuthProvider>
    );

    // Wait for item to appear
    await waitFor(() => {
      expect(screen.getByText("PEEF Master's Level Scholarship Program")).toBeInTheDocument();
    });

    // Verify Design Preview banner is completely removed
    expect(screen.queryByText(/Design Preview/i)).not.toBeInTheDocument();
    expect(screen.getByText('1 opportunities')).toBeInTheDocument();
  });

  it('renders opportunity details and executes deterministic eligibility check', async () => {
    localStorage.setItem('accessai_token', 'mock-jwt-token');
    (authApi.getMe as any).mockResolvedValue({
      id: 'user-1',
      email: 'student@example.pk',
      role: 'user',
      is_active: true,
      created_at: '2026-01-01T00:00:00Z',
    });

    (opportunitiesApi.getById as any).mockResolvedValue({
      id: 'opp-1',
      title: "PEEF Master's Level Scholarship Program",
      organization: 'Punjab Educational Endowment Fund (PEEF)',
      category: 'scholarship',
      opportunity_type: 'scholarship',
      short_description: 'Scholarship program description',
      full_description: 'Detailed official criteria description',
      application_deadline: '2026-12-31',
      verification_status: 'verified',
      is_active: true,
      rules_version: 1,
      rules: [
        {
          rule_type: 'min_education',
          rule_value: { min_level: 'Undergraduate / Bachelors' },
          verbatim_quote: 'Applicant must have completed 16 years of education (Bachelors)',
          is_mandatory: true,
        },
      ],
      education_levels: ['Undergraduate / Bachelors'],
      fields_of_study: [],
      eligible_countries: ['Pakistan'],
      required_skills: [],
      required_documents: ['Income Certificate', 'Academic Transcript'],
      official_application_url: 'https://peef.org.pk/apply',
      official_source_url: 'https://peef.org.pk',
      created_at: '2026-01-01T00:00:00Z',
    });

    (opportunitiesApi.evaluateEligibility as any).mockResolvedValue({
      opportunity_id: 'opp-1',
      user_id: 'user-1',
      status: 'eligible',
      summary: 'You satisfy all 1 checked eligibility requirements.',
      requirements_checked: 1,
      requirements_passed: 1,
      requirements_failed: 0,
      requirements_missing: 0,
      missing_information: [],
      reasons: [],
      rule_results: [
        {
          rule_type: 'min_education',
          is_mandatory: true,
          passed: true,
          is_missing_data: false,
          reason: 'Education level satisfies minimum requirement.',
          verbatim_quote: 'Applicant must have completed 16 years of education (Bachelors)',
        },
      ],
      evaluation_timestamp: '2026-11-21T15:00:00Z',
      rules_version: 1,
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/opportunities/opp-1']}>
          <Routes>
            <Route path="/opportunities/:id" element={<OpportunityDetailsPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("PEEF Master's Level Scholarship Program")).toBeInTheDocument();
    });

    // Check My Eligibility button
    const checkBtn = screen.getByText('Check My Eligibility');
    expect(checkBtn).toBeInTheDocument();
    fireEvent.click(checkBtn);

    await waitFor(() => {
      expect(screen.getByText(/You satisfy all 1 checked eligibility requirements/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Applicant must have completed 16 years of education/i).length).toBeGreaterThan(0);
    });
  });
});
