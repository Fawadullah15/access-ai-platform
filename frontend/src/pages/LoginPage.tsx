import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/common/Logo';
import { Icon } from '../components/common/Icon';
import { Alert } from '../components/Alert';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/profile';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid login credentials.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Visual Brand Column */}
      <div className="auth-visual">
        <Logo light />
        <div>
          <span className="section-kicker light">A future within reach</span>
          <h1>Welcome back to your next opportunity.</h1>
          <p>
            Personalized guidance, trusted listings and practical support — all
            in one place.
          </p>
        </div>
        <small>Islamabad · Pakistan</small>
      </div>

      {/* Form Panel */}
      <main className="auth-panel">
        <Link to="/" className="back-link">
          ← Back to home
        </Link>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <span className="form-kicker">Sign in</span>
            <h2>Sign In to AccessAI</h2>
            <p>Enter your details to continue.</p>
          </div>

          {errorMessage && (
            <Alert
              type="error"
              message={errorMessage}
              onClose={() => setErrorMessage(null)}
            />
          )}

          <label className="field" htmlFor="email">
            <span>Email address</span>
            <div className="input-wrap">
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </label>

          <label className="field" htmlFor="password">
            <span>Password</span>
            <div className="input-wrap">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide' : 'Show'}
              >
                <Icon name="eye" size={17} /> {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <div className="form-row">
            <label className="check-label">
              <input type="checkbox" defaultChecked /> Remember me
            </label>
            <button type="button" className="link">
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="primary form-submit"
          >
            {isSubmitting ? 'Verifying...' : 'Sign in'} <Icon name="arrow" />
          </button>

          <p className="switch-auth">
            New to AccessAI? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </main>
    </div>
  );
};
