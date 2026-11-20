import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChevronDown, Globe, Home, Bot, Info, LogOut, User as UserIcon } from 'lucide-react';

// AccessAI brand logo — triangular "A" mark matching the reference image exactly
const AccessAILogo: React.FC = () => (
  <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="logoGrad" x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4F9CF9" />
        <stop offset="45%" stopColor="#5B6CF0" />
        <stop offset="100%" stopColor="#9B59F5" />
      </linearGradient>
      <linearGradient id="logoGrad2" x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2E7DD1" />
        <stop offset="100%" stopColor="#6B3AC9" />
      </linearGradient>
    </defs>
    {/* Outer triangle */}
    <polygon points="19,1 37,34 1,34" fill="url(#logoGrad)" />
    {/* Inner darker triangle for depth */}
    <polygon points="19,9 30,30 8,30" fill="url(#logoGrad2)" opacity="0.5"/>
    {/* Center vertical stripe */}
    <rect x="17.5" y="9" width="3" height="21" fill="white" opacity="0.5" rx="1"/>
    {/* Horizontal crossbar of the A */}
    <rect x="11" y="23" width="16" height="2.5" fill="white" opacity="0.4" rx="1"/>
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
    <header className="nb-header">
      <div className="nb-container">
        {/* Brand */}
        <Link to="/" className="nb-brand">
          <AccessAILogo />
          <div className="nb-brand-text">
            <span className="nb-brand-name">AccessAI</span>
            <span className="nb-brand-tagline">Every Opportunity, Within Everyone's Reach</span>
          </div>
        </Link>

        {/* Primary Navigation */}
        <nav className="nb-nav">
          <Link to="/" className="nb-link nb-link-home">
            <Home size={14} strokeWidth={2.5} />
            <span>Home</span>
          </Link>

          <div
            className="nb-dd-wrap"
            onMouseEnter={() => setOpportunitiesOpen(true)}
            onMouseLeave={() => setOpportunitiesOpen(false)}
          >
            <button className="nb-link nb-link-plain">
              <span>Opportunities</span>
              <ChevronDown size={13} />
            </button>
            {opportunitiesOpen && (
              <div className="nb-dd-menu">
                <Link to="/" className="nb-dd-item">🎓 Scholarships</Link>
                <Link to="/" className="nb-dd-item">💼 Internships</Link>
                <Link to="/" className="nb-dd-item">🏢 Jobs</Link>
                <Link to="/" className="nb-dd-item">📚 Training Programs</Link>
                <Link to="/" className="nb-dd-item">🌍 Study Abroad</Link>
              </div>
            )}
          </div>

          <Link to="/" className="nb-link nb-link-plain">
            <Bot size={14} />
            <span>AI Assistant</span>
          </Link>

          <div
            className="nb-dd-wrap"
            onMouseEnter={() => setResourcesOpen(true)}
            onMouseLeave={() => setResourcesOpen(false)}
          >
            <button className="nb-link nb-link-plain">
              <span>Resources</span>
              <ChevronDown size={13} />
            </button>
            {resourcesOpen && (
              <div className="nb-dd-menu">
                <Link to="/" className="nb-dd-item">📖 Application Guide</Link>
                <Link to="/" className="nb-dd-item">📝 Document Checklist</Link>
                <Link to="/" className="nb-dd-item">❓ FAQ</Link>
              </div>
            )}
          </div>

          <Link to="/" className="nb-link nb-link-plain">
            <Info size={14} />
            <span>About</span>
          </Link>
        </nav>

        {/* Right section */}
        <div className="nb-actions">
          {/* Language selector */}
          <div
            className="nb-dd-wrap"
            onMouseEnter={() => setLangOpen(true)}
            onMouseLeave={() => setLangOpen(false)}
          >
            <button className="nb-lang-btn">
              <Globe size={14} />
              <span>{currentLang}</span>
              <ChevronDown size={12} />
            </button>
            {langOpen && (
              <div className="nb-dd-menu nb-dd-right">
                {languages.map(lang => (
                  <button
                    key={lang}
                    className="nb-dd-item"
                    onClick={() => { setCurrentLang(lang); setLangOpen(false); }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <>
              <Link to="/profile" className="nb-btn-login">
                <UserIcon size={14} />
                <span>Profile</span>
              </Link>
              <button onClick={handleLogout} className="nb-btn-login">
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nb-btn-login">Login</Link>
              <Link to="/register" className="nb-btn-signup">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
