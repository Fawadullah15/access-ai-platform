import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChevronDown, Globe, Home, User as UserIcon, LogOut } from 'lucide-react';

// AccessAI Logo icon: Modern two-tone faceted gradient 'A'
const AccessAILogo: React.FC = () => (
  <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      {/* Left blue-cyan stroke */}
      <linearGradient id="logoLeftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00D2FF" />
        <stop offset="60%" stopColor="#0072FF" />
        <stop offset="100%" stopColor="#1E40AF" />
      </linearGradient>
      {/* Right purple-magenta stroke */}
      <linearGradient id="logoRightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#818CF8" />
        <stop offset="50%" stopColor="#9333EA" />
        <stop offset="100%" stopColor="#C026D3" />
      </linearGradient>
    </defs>
    {/* Left Leg */}
    <path
      d="M14.5 4.5 C15.5 2.5 17.5 2.5 18.5 4.5 L29 27 C29.8 28.6 28.6 30.5 26.8 30.5 L22.5 30.5 C21.2 30.5 20.1 29.8 19.5 28.6 L17 23.5 L9.5 23.5 L7.5 28.5 C7 29.8 5.8 30.5 4.5 30.5 L2.5 30.5 C0.8 30.5 -0.4 28.6 0.4 27 L14.5 4.5 Z"
      fill="url(#logoLeftGrad)"
    />
    {/* Right Facet Overlay */}
    <path
      d="M17 3.5 L28 27 C28.5 28.2 27.8 29.5 26.5 29.5 L22.5 29.5 C21.5 29.5 20.6 28.9 20.1 28 L17 21 L22 21 L17 3.5 Z"
      fill="url(#logoRightGrad)"
      opacity="0.95"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [opportunitiesOpen, setOpportunitiesOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('English');

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const languages = ['English', 'اردو', 'پښتو'];

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <AccessAILogo />
          <div className="brand-text">
            <span className="brand-title">AccessAI</span>
            <span className="brand-tagline">Every Opportunity, Within Everyone's Reach</span>
          </div>
        </Link>

        {/* Center Navigation Links */}
        <nav className="navbar-nav">
          <Link to="/" className="nav-item-active">
            <Home size={14} className="nav-home-icon" />
            <span>Home</span>
          </Link>

          {/* Opportunities Dropdown */}
          <div
            className="nav-dropdown-wrapper"
            onMouseEnter={() => setOpportunitiesOpen(true)}
            onMouseLeave={() => setOpportunitiesOpen(false)}
          >
            <button type="button" className="nav-item">
              <span>Opportunities</span>
              <ChevronDown size={13} className="chevron-icon" />
            </button>
            {opportunitiesOpen && (
              <div className="nav-dropdown-menu">
                <Link to="/" className="nav-dropdown-item">🎓 Scholarships</Link>
                <Link to="/" className="nav-dropdown-item">💼 Internships</Link>
                <Link to="/" className="nav-dropdown-item">🏢 Jobs</Link>
                <Link to="/" className="nav-dropdown-item">📚 Training Programs</Link>
                <Link to="/" className="nav-dropdown-item">🌍 Study Abroad</Link>
              </div>
            )}
          </div>

          <Link to="/" className="nav-item">
            <span>AI Assistant</span>
          </Link>

          {/* Resources Dropdown */}
          <div
            className="nav-dropdown-wrapper"
            onMouseEnter={() => setResourcesOpen(true)}
            onMouseLeave={() => setResourcesOpen(false)}
          >
            <button type="button" className="nav-item">
              <span>Resources</span>
              <ChevronDown size={13} className="chevron-icon" />
            </button>
            {resourcesOpen && (
              <div className="nav-dropdown-menu">
                <Link to="/" className="nav-dropdown-item">📖 Application Guide</Link>
                <Link to="/" className="nav-dropdown-item">📝 Document Checklist</Link>
                <Link to="/" className="nav-dropdown-item">❓ FAQ</Link>
              </div>
            )}
          </div>

          <Link to="/" className="nav-item">
            <span>About</span>
          </Link>
        </nav>

        {/* Right Action Items */}
        <div className="navbar-actions">
          {/* Language Selector */}
          <div
            className="nav-dropdown-wrapper"
            onMouseEnter={() => setLangOpen(true)}
            onMouseLeave={() => setLangOpen(false)}
          >
            <button type="button" className="lang-selector-btn" aria-label="Select Language">
              <Globe size={14} className="globe-icon" />
              <span>{currentLang}</span>
              <ChevronDown size={12} className="chevron-icon" />
            </button>
            {langOpen && (
              <div className="nav-dropdown-menu nav-dropdown-right">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className="nav-dropdown-item"
                    onClick={() => {
                      setCurrentLang(lang);
                      setLangOpen(false);
                    }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Auth Buttons */}
          {user ? (
            <div className="auth-buttons-group">
              <Link to="/profile" className="btn-login">
                <UserIcon size={14} />
                <span>Profile</span>
              </Link>
              <button onClick={handleLogout} className="btn-login" aria-label="Sign out">
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="auth-buttons-group">
              <Link to="/login" className="btn-login">
                Login
              </Link>
              <Link to="/register" className="btn-signup">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
