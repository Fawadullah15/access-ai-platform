import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/common/Logo';
import { Icon } from '../components/common/Icon';
import { Alert } from '../components/Alert';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState<'en' | 'ur' | 'ps'>('en');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage('Please provide both email and password.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register(email, password, fullName, language);
      navigate('/profile');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Registration failed. Please check your information.';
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
          <h1>Start with what you know. We'll help with what's next.</h1>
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
            <span className="form-kicker">Create your account</span>
            <h2>Create an AccessAI Account</h2>
            <p>It takes less than two minutes.</p>
          </div>

          {errorMessage && (
            <Alert
              type="error"
              message={errorMessage}
              onClose={() => setErrorMessage(null)}
            />
          )}

          <label className="field" htmlFor="full-name">
            <span>Full Name</span>
            <div className="input-wrap">
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ayesha Khan"
              />
            </div>
          </label>

          <label className="field" htmlFor="email">
            <span>Email Address</span>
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
                autoComplete="new-password"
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

          <label className="field" htmlFor="preferred-language">
            <span>Preferred Language</span>
            <select
              id="preferred-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'ur' | 'ps')}
            >
              <option value="en">English</option>
              <option value="ur">اردو - Urdu</option>
              <option value="ps">پښتو - Pashto</option>
            </select>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="primary form-submit"
          >
            {isSubmitting ? 'Registering...' : 'Complete Registration'}{' '}
            <Icon name="arrow" />
          </button>

          <p className="switch-auth">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </main>
    </div>
  );
};
