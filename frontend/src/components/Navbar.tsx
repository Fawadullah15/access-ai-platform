import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChevronDown, Globe, Home, Briefcase, Bot, BookOpen, Info, LogOut, User as UserIcon } from 'lucide-react';

// AccessAI brand logo — triangular "A" mark matching the reference image
const AccessAILogo: React.FC = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="50%" stopColor="#6366F1" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
    </defs>
    <polygon points="18,2 34,32 2,32" fill="url(#logoGrad)" />
    <polygon points="18,10 26,28 10,28" fill="rgba(0,0,0,0.25)" />
    <line x1="18" y1="10" x2="18" y2="28" stroke="white" strokeWidth="1.5" strokeOpacity="0.6" />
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
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <AccessAILogo />
          <div className="navbar-brand-text">
            <span className="navbar-brand-name">AccessAI</span>
            <span className="navbar-brand-tagline">Every Opportunity, Within Everyone's Reach</span>
          </div>
        </Link>

        {/* Primary Navigation */}
        <nav className="navbar-nav">
          <Link to="/" className="navbar-link navbar-link-active">
            <Home size={15} />
            <span>Home</span>
          </Link>

          {/* Opportunities dropdown */}
          <div
            className="navbar-dropdown-wrapper"
            onMouseEnter={() => setOpportunitiesOpen(true)}
            onMouseLeave={() => setOpportunitiesOpen(false)}
          >
            <button className="navbar-link navbar-link-dropdown">
              <span>Opportunities</span>
              <ChevronDown size={14} />
            </button>
            {opportunitiesOpen && (
              <div className="navbar-dropdown-menu">
                <Link to="/" className="navbar-dropdown-item">🎓 Scholarships</Link>
                <Link to="/" className="navbar-dropdown-item">💼 Internships</Link>
                <Link to="/" className="navbar-dropdown-item">🏢 Jobs</Link>
                <Link to="/" className="navbar-dropdown-item">📚 Training Programs</Link>
                <Link to="/" className="navbar-dropdown-item">🌍 Study Abroad</Link>
              </div>
            )}
          </div>

          <Link to="/" className="navbar-link">
            <Bot size={15} />
            <span>AI Assistant</span>
          </Link>

          {/* Resources dropdown */}
          <div
            className="navbar-dropdown-wrapper"
            onMouseEnter={() => setResourcesOpen(true)}
            onMouseLeave={() => setResourcesOpen(false)}
          >
            <button className="navbar-link navbar-link-dropdown">
              <span>Resources</span>
              <ChevronDown size={14} />
            </button>
            {resourcesOpen && (
              <div className="navbar-dropdown-menu">
                <Link to="/" className="navbar-dropdown-item">📖 Application Guide</Link>
                <Link to="/" className="navbar-dropdown-item">📝 Document Checklist</Link>
                <Link to="/" className="navbar-dropdown-item">❓ FAQ</Link>
              </div>
            )}
          </div>

          <Link to="/" className="navbar-link">
            <Info size={15} />
            <span>About</span>
          </Link>
        </nav>

        {/* Right section */}
        <div className="navbar-actions">
          {/* Language selector */}
          <div
            className="navbar-dropdown-wrapper"
            onMouseEnter={() => setLangOpen(true)}
            onMouseLeave={() => setLangOpen(false)}
          >
            <button className="navbar-lang-btn">
              <Globe size={15} />
              <span>{currentLang}</span>
              <ChevronDown size={13} />
            </button>
            {langOpen && (
              <div className="navbar-dropdown-menu navbar-dropdown-right">
                {languages.map(lang => (
                  <button
                    key={lang}
                    className="navbar-dropdown-item"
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
              <Link to="/profile" className="navbar-btn-outline">
                <UserIcon size={15} />
                <span>Profile</span>
              </Link>
              <button onClick={handleLogout} className="navbar-btn-outline">
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-btn-outline">Login</Link>
              <Link to="/register" className="navbar-btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
