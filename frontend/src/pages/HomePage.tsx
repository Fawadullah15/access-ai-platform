import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Search, MapPin, ChevronDown, ArrowRight, ArrowDown,
  Shield, Zap, Globe, TrendingUp,
  GraduationCap, Briefcase, Laptop, BarChart2, Star, MessageCircle,
} from 'lucide-react';

const POPULAR = ['Scholarships', 'Government Jobs', 'Internships', 'Training Programs', 'Study Abroad'];
const LOCATIONS = ['All Pakistan', 'Punjab', 'Sindh', 'KPK', 'Balochistan', 'Islamabad', 'AJK', 'Gilgit-Baltistan'];

const FEATURES = [
  { icon: Shield, label: 'Verified Opportunities', sub: 'Trusted and authentic sources', color: '#6366F1' },
  { icon: Zap,    label: 'AI-Powered Guidance',    sub: 'Get personalized advice',       color: '#FBBF24' },
  { icon: Globe,  label: 'Multilingual Support',   sub: 'Pashto · Urdu · English',      color: '#3B82F6' },
  { icon: TrendingUp, label: 'Build a Better Future', sub: 'Your growth, our mission',  color: '#10B981' },
];

const CATS = [
  { Icon: GraduationCap, label: 'Scholarships',       sub: 'Fund your education', iconBg: '#EEF2FF', iconColor: '#4F46E5' },
  { Icon: Briefcase,     label: 'Internships',         sub: 'Gain experience',     iconBg: '#FFF7ED', iconColor: '#EA580C' },
  { Icon: Laptop,        label: 'Jobs',                sub: 'Find your career',    iconBg: '#EFF6FF', iconColor: '#2563EB' },
  { Icon: BarChart2,     label: 'Training Programs',   sub: 'Develop new skills',  iconBg: '#ECFDF5', iconColor: '#059669' },
  { Icon: Star,          label: 'Other Opportunities', sub: 'Explore more',        iconBg: '#FEFCE8', iconColor: '#D97706' },
];

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [query, setQuery]       = useState('');
  const [location, setLocation] = useState('All Pakistan');
  const [locOpen, setLocOpen]   = useState(false);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); };

  return (
    <div className="hp-root">

      {/* ══ HERO ══════════════════════════════════════════════════════════════ */}
      <section className="hp-hero">

        {/* Background photo — the actual Faisal Mosque sunset image */}
        <div className="hp-hero-bg" />

        {/* Gradient overlays: dark-left so text is readable; keep right visible */}
        <div className="hp-hero-overlay" />

        {/* Content */}
        <div className="hp-hero-body">

          {/* Badge */}
          <div className="hp-badge">
            <span className="hp-badge-dot" aria-hidden="true" />
            Pakistan's AI-Powered Opportunity Platform
          </div>

          {/* Headline */}
          <h1 className="hp-headline">
            Your Gateway to <br />
            Better <span className="hp-headline-grad">Opportunities</span>
          </h1>

          {/* Subheadline */}
          <p className="hp-sub">
            Discover scholarships, internships, jobs and more — powered by AI,<br />
            in your language:{' '}
            <span className="hp-lang-ps">Pashto</span>,{' '}
            <span className="hp-lang-ur">Urdu</span> or{' '}
            <span className="hp-lang-en">English</span>.
          </p>

          {/* Search bar */}
          <form className="hp-search-form" onSubmit={handleSearch}>
            <div className="hp-search-bar">
              <Search size={18} className="hp-search-ico" />
              <input
                type="text"
                className="hp-search-input"
                placeholder="Search for scholarships, jobs, internships..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                aria-label="Search opportunities"
              />
              <div className="hp-search-sep" />
              <div className="hp-loc-wrap">
                <MapPin size={15} className="hp-loc-ico" />
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    className="hp-loc-btn"
                    onClick={() => setLocOpen(o => !o)}
                  >
                    {location}
                    <ChevronDown size={13} />
                  </button>
                  {locOpen && (
                    <div className="hp-loc-menu">
                      {LOCATIONS.map(loc => (
                        <button
                          key={loc}
                          type="button"
                          className={`hp-loc-opt${location === loc ? ' hp-loc-opt-active' : ''}`}
                          onClick={() => { setLocation(loc); setLocOpen(false); }}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button type="submit" className="hp-search-btn">
                <ArrowRight size={17} />
                Search
              </button>
            </div>
          </form>

          {/* Popular searches */}
          <div className="hp-popular">
            <span className="hp-popular-label">🔥 Popular Searches:</span>
            {POPULAR.map(tag => (
              <button
                key={tag}
                type="button"
                className="hp-popular-tag"
                onClick={() => setQuery(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Feature pillars bar — sitting at the bottom of the hero */}
        <div className="hp-features-wrap">
          <div className="hp-features-bar">
            {FEATURES.map((f, i) => (
              <React.Fragment key={f.label}>
                <div className="hp-feature">
                  <span className="hp-feature-icon" style={{ color: f.color }}>
                    <f.icon size={26} strokeWidth={1.75} />
                  </span>
                  <div>
                    <div className="hp-feature-label">{f.label}</div>
                    <div className="hp-feature-sub">{f.sub}</div>
                  </div>
                </div>
                {i < FEATURES.length - 1 && <div className="hp-feature-sep" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CATEGORIES ═══════════════════════════════════════════════════════ */}
      <section className="hp-cats-section">
        {/* Wave SVG connecting hero to white section */}
        <div className="hp-wave" aria-hidden="true">
          <svg viewBox="0 0 1440 56" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,0 C480,56 960,56 1440,0 L1440,56 L0,56 Z" fill="white"/>
          </svg>
        </div>

        <div className="hp-cats-inner">
          {/* Section eyebrow */}
          <div className="hp-eyebrow-row">
            <span className="hp-eyebrow-line" />
            <span className="hp-eyebrow-text">Explore Opportunities</span>
            <span className="hp-eyebrow-line" />
          </div>

          <h2 className="hp-cats-title">
            Opportunities for Every <span className="hp-cats-title-accent">Dream</span>
          </h2>
          <p className="hp-cats-sub">Find the right opportunity in the right language</p>

          {/* Cards */}
          <div className="hp-cats-grid">
            {CATS.map(({ Icon, label, sub, iconBg, iconColor }) => (
              <button key={label} type="button" className="hp-cat-card">
                <span className="hp-cat-icon" style={{ background: iconBg, color: iconColor }}>
                  <Icon size={28} strokeWidth={1.75} />
                </span>
                <div className="hp-cat-text">
                  <span className="hp-cat-label">{label}</span>
                  <span className="hp-cat-sub">{sub}</span>
                </div>
                <ArrowRight size={16} className="hp-cat-arrow" />
              </button>
            ))}
          </div>

          {/* Scroll indicator */}
          <div className="hp-scroll-wrap">
            <button className="hp-scroll-btn" type="button" aria-label="Scroll down">
              <ArrowDown size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Auth prompt — only when logged out */}
      {!user && (
        <section className="hp-auth-prompt">
          <p>Create your free account to save opportunities and check eligibility instantly.</p>
          <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
            <Link to="/register" className="hp-auth-primary">Get Started Free</Link>
            <Link to="/login"    className="hp-auth-secondary">Sign In</Link>
          </div>
        </section>
      )}

      {/* Chat bubble */}
      <button className="hp-chat-bubble" type="button" aria-label="Open AI Assistant">
        <MessageCircle size={22} />
      </button>
    </div>
  );
};
