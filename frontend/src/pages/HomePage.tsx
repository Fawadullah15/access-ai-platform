import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  MapPin,
  ChevronDown,
  ArrowRight,
  ArrowDown,
  Shield,
  Zap,
  Globe,
  TrendingUp,
  GraduationCap,
  Briefcase,
  Laptop,
  BarChart2,
  Star,
  MessageCircle,
} from 'lucide-react';

// ── Popular search tags ───────────────────────────────────────────────────────
const POPULAR_SEARCHES = ['Scholarships', 'Government Jobs', 'Internships', 'Training Programs', 'Study Abroad'];

// ── Location options ──────────────────────────────────────────────────────────
const LOCATIONS = [
  'All Pakistan',
  'Punjab',
  'Sindh',
  'KPK',
  'Balochistan',
  'Islamabad',
  'AJK',
  'Gilgit-Baltistan',
];

// ── Feature pillars ───────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: <Shield size={28} />,
    title: 'Verified Opportunities',
    subtitle: 'Trusted and authentic sources',
    color: '#6366F1',
  },
  {
    icon: <Zap size={28} />,
    title: 'AI-Powered Guidance',
    subtitle: 'Get personalized advice',
    color: '#F59E0B',
  },
  {
    icon: <Globe size={28} />,
    title: 'Multilingual Support',
    subtitle: 'Pashto · Urdu · English',
    color: '#3B82F6',
  },
  {
    icon: <TrendingUp size={28} />,
    title: 'Build a Better Future',
    subtitle: 'Your growth, our mission',
    color: '#10B981',
  },
];

// ── Opportunity categories ────────────────────────────────────────────────────
const CATEGORIES = [
  {
    icon: <GraduationCap size={32} />,
    title: 'Scholarships',
    subtitle: 'Fund your education',
    color: '#6366F1',
    bg: '#EEF2FF',
  },
  {
    icon: <Briefcase size={32} />,
    title: 'Internships',
    subtitle: 'Gain experience',
    color: '#F59E0B',
    bg: '#FFFBEB',
  },
  {
    icon: <Laptop size={32} />,
    title: 'Jobs',
    subtitle: 'Find your career',
    color: '#3B82F6',
    bg: '#EFF6FF',
  },
  {
    icon: <BarChart2 size={32} />,
    title: 'Training Programs',
    subtitle: 'Develop new skills',
    color: '#10B981',
    bg: '#ECFDF5',
  },
  {
    icon: <Star size={32} />,
    title: 'Other Opportunities',
    subtitle: 'Explore more',
    color: '#F59E0B',
    bg: '#FFFBEB',
  },
];

// ── Main Component ────────────────────────────────────────────────────────────
export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('All Pakistan');
  const [locationOpen, setLocationOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Connect to search when Phase 02 is implemented
    if (searchQuery.trim()) {
      console.log('Searching for:', searchQuery, 'in', location);
    }
  };

  const handlePopularSearch = (tag: string) => {
    setSearchQuery(tag);
  };

  return (
    <div className="homepage">
      {/* ── HERO SECTION ──────────────────────────────────────────────────── */}
      <section className="hero-section">
        {/* Background image with gradient overlay */}
        <div className="hero-bg">
          <div className="hero-bg-gradient" />
        </div>

        {/* Hero content */}
        <div className="hero-content">
          {/* Badge */}
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Pakistan's AI-Powered Opportunity Platform
          </div>

          {/* Headline */}
          <h1 className="hero-headline">
            Your Gateway to <br />
            Better{' '}
            <span className="hero-headline-accent">Opportunities</span>
          </h1>

          {/* Subheadline */}
          <p className="hero-subheadline">
            Discover scholarships, internships, jobs and more — powered by AI,<br className="hero-br" />
            in your language:{' '}
            <span className="lang-pashto">Pashto</span>,{' '}
            <span className="lang-urdu">Urdu</span> or{' '}
            <span className="lang-english">English</span>.
          </p>

          {/* Search Bar */}
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-bar">
              {/* Query input */}
              <div className="search-input-wrapper">
                <Search size={18} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search for scholarships, jobs, internships..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  aria-label="Search opportunities"
                />
              </div>

              {/* Divider */}
              <div className="search-divider" />

              {/* Location dropdown */}
              <div className="search-location-wrapper">
                <MapPin size={16} className="location-icon" />
                <div className="location-dropdown">
                  <button
                    type="button"
                    className="location-btn"
                    onClick={() => setLocationOpen(!locationOpen)}
                    aria-expanded={locationOpen}
                    aria-label="Select location"
                  >
                    <span>{location}</span>
                    <ChevronDown size={14} />
                  </button>
                  {locationOpen && (
                    <div className="location-menu">
                      {LOCATIONS.map(loc => (
                        <button
                          key={loc}
                          type="button"
                          className={`location-option${location === loc ? ' location-option-active' : ''}`}
                          onClick={() => { setLocation(loc); setLocationOpen(false); }}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Search button */}
              <button type="submit" className="search-btn">
                <ArrowRight size={18} />
                <span>Search</span>
              </button>
            </div>
          </form>

          {/* Popular searches */}
          <div className="popular-searches">
            <span className="popular-label">🔥 Popular Searches:</span>
            {POPULAR_SEARCHES.map(tag => (
              <button
                key={tag}
                type="button"
                className="popular-tag"
                onClick={() => handlePopularSearch(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Feature pillars bar */}
        <div className="features-bar">
          <div className="features-bar-inner">
            {FEATURES.map((f, i) => (
              <React.Fragment key={f.title}>
                <div className="feature-pill">
                  <span className="feature-icon" style={{ color: f.color }}>
                    {f.icon}
                  </span>
                  <div className="feature-text">
                    <span className="feature-title">{f.title}</span>
                    <span className="feature-subtitle">{f.subtitle}</span>
                  </div>
                </div>
                {i < FEATURES.length - 1 && <div className="feature-divider" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ── OPPORTUNITY CATEGORIES SECTION ───────────────────────────────── */}
      <section className="categories-section">
        {/* Wave decoration at top */}
        <div className="categories-wave" aria-hidden="true">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,0 C360,60 1080,60 1440,0 L1440,60 L0,60 Z" fill="white" />
          </svg>
        </div>

        <div className="categories-container">
          {/* Section header */}
          <div className="categories-header">
            <div className="section-eyebrow">
              <div className="eyebrow-line" />
              <span className="eyebrow-text">Explore Opportunities</span>
              <div className="eyebrow-line" />
            </div>
            <h2 className="categories-title">
              Opportunities for Every <span className="title-accent">Dream</span>
            </h2>
            <p className="categories-subtitle">Find the right opportunity in the right language</p>
          </div>

          {/* Category cards */}
          <div className="category-cards">
            {CATEGORIES.map(cat => (
              <button key={cat.title} className="category-card" type="button">
                <span className="category-icon" style={{ background: cat.bg, color: cat.color }}>
                  {cat.icon}
                </span>
                <div className="category-info">
                  <span className="category-title">{cat.title}</span>
                  <span className="category-sub">{cat.subtitle}</span>
                </div>
                <span className="category-arrow" style={{ color: cat.color }}>
                  <ArrowRight size={18} />
                </span>
              </button>
            ))}
          </div>

          {/* Scroll down indicator */}
          <div className="scroll-indicator">
            <button className="scroll-btn" type="button" aria-label="Scroll down">
              <ArrowDown size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* ── AUTH PROMPT (if not logged in) ───────────────────────────────── */}
      {!user && (
        <section className="auth-prompt-section">
          <div className="auth-prompt-inner">
            <p className="auth-prompt-text">
              Create your free account to save opportunities and check your eligibility instantly.
            </p>
            <div className="auth-prompt-actions">
              <Link to="/register" className="auth-cta-primary">Get Started Free</Link>
              <Link to="/login" className="auth-cta-secondary">Sign In</Link>
            </div>
          </div>
        </section>
      )}

      {/* ── CHAT BUBBLE (floating) ──────────────────────────────────────── */}
      <button className="chat-bubble" type="button" aria-label="Open AI Assistant">
        <MessageCircle size={22} />
      </button>
    </div>
  );
};
