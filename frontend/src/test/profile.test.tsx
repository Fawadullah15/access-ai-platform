import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProfilePage } from '../pages/ProfilePage';
import * as AuthContextModule from '../context/AuthContext';
import * as ClientModule from '../api/client';

describe('Profile Page Form & Validation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'tariq@accessai.pk',
        role: 'user',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      token: 'valid_test_token',
      isLoading: false,
      error: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
    });
  });

  it('renders existing profile fields and rejects invalid CGPA values', async () => {
    // Mock getMyProfile resolving with an existing profile
    vi.spyOn(ClientModule.profileApi, 'getMyProfile').mockResolvedValue({
      id: 'prof-123',
      user_id: '123e4567-e89b-12d3-a456-426614174000',
      full_name: 'Tariq Aziz',
      country: 'Pakistan',
      province: 'Punjab',
      city: 'Lahore',
      institution: 'Punjab University',
      education_level: 'Undergraduate',
      field_of_study: 'Software Engineering',
      graduation_year: 2026,
      cgpa: 3.5,
      skills: ['Python', 'SQL'],
      preferred_language: 'ur',
      email: 'tariq@accessai.pk',
    });

    render(<ProfilePage />);

    // Wait for profile data to load into inputs
    await waitFor(() => {
      expect(screen.getByDisplayValue('Tariq Aziz')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Punjab University')).toBeInTheDocument();
      expect(screen.getByDisplayValue('3.5')).toBeInTheDocument();
    });

    // Enter invalid CGPA > 4.0
    const cgpaInput = screen.getByLabelText(/cgpa/i);
    const saveButton = screen.getByRole('button', { name: /save profile/i });
    const form = saveButton.closest('form')!;

    fireEvent.change(cgpaInput, { target: { value: '4.85' } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText(/cgpa must be a valid number between 0.00 and 4.00/i)).toBeInTheDocument();
    });
  });

  it('rejects invalid age values below 10 or above 100', async () => {
    vi.spyOn(ClientModule.profileApi, 'getMyProfile').mockResolvedValue({
      full_name: 'Young Student',
      preferred_language: 'en',
    });

    render(<ProfilePage />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('Young Student')).toBeInTheDocument();
    });

    const ageInput = screen.getByLabelText(/^age/i);
    const saveButton = screen.getByRole('button', { name: /save profile/i });
    const form = saveButton.closest('form')!;

    fireEvent.change(ageInput, { target: { value: '4' } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText(/age must be between 10 and 100/i)).toBeInTheDocument();
    });
  });
});
