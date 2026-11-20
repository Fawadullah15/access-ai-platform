import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AuthProvider } from '../context/AuthContext';
import { Alert } from '../components/Alert';

describe('Frontend Authentication UI & Validation', () => {
  it('renders login form and rejects submission with empty inputs', async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { name: /sign in to accessai/i })).toBeInTheDocument();
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    const form = submitButton.closest('form')!;

    // Submit without typing
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText(/please fill in both email and password/i)).toBeInTheDocument();
    });
  });

  it('renders registration form and enforces minimum 8 characters password rule', async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { name: /create an accessai account/i })).toBeInTheDocument();

    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const langSelect = screen.getByLabelText(/preferred language/i);
    const submitButton = screen.getByRole('button', { name: /complete registration/i });

    // Verify language options exist
    expect(langSelect).toBeInTheDocument();
    expect(screen.getByText(/english/i)).toBeInTheDocument();
    expect(screen.getByText(/اردو - urdu/i)).toBeInTheDocument();
    expect(screen.getByText(/پښتو - pashto/i)).toBeInTheDocument();

    // Fill valid name & email but short password
    fireEvent.change(nameInput, { target: { value: 'Ahmad Khan' } });
    fireEvent.change(emailInput, { target: { value: 'ahmad@example.pk' } });
    fireEvent.change(passwordInput, { target: { value: 'short' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/password must be at least 8 characters long/i)).toBeInTheDocument();
    });
  });

  it('renders alert component and handles dismiss callback', () => {
    const handleClose = vi.fn();
    const { rerender } = render(
      <Alert type="error" message="Invalid email or password" onClose={handleClose} />
    );

    expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    const closeBtn = screen.getByLabelText('Dismiss alert');
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Test success alert type
    rerender(<Alert type="success" message="Profile saved successfully" />);
    expect(screen.getByText('Profile saved successfully')).toBeInTheDocument();
  });
});
