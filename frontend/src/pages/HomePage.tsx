import React, { useState } from 'react';
import { HeroBg } from '../components/HeroBg';
import {
  Search,
  MapPin,
  ChevronDown,
  ArrowRight,
  ArrowDown,
  MessageCircle,
} from 'lucide-react';

const POPULAR_TAGS = [
  'Scholarships',
  'Government Jobs',
  'Internships',
  'Training Programs',
  'Study Abroad',
];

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

export const HomePage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('All Pakistan');
  const [locOpen, setLocOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="home-container">
      {/* ══════════════════ HERO SECTION ══════════════════ */}
      <section className="hero-section">
        {/* Vector Landscape Background */}
        <HeroBg />

        {/* Hero Content Layer */}
        <div className="hero-inner">
          <div className="hero-text-content">
            {/* Platform Badge */}
            <div className="hero-badge">
              <span className="badge-pulse-dot" />
              <span>Pakistan's AI-Powered Opportunity Platform</span>
            </div>

            {/* Editorial Headline */}
            <h1 className="hero-title">
              Your Gateway to <br />
              Better <span className="gradient-opportunities">Opportunities</span>
            </h1>

            {/* Trilingual Subtitle */}
            <p className="hero-subtitle">
              Discover scholarships, internships, jobs and more — powered by AI,<br className="hidden-mobile" />
              in your language: <span className="lang-tag-pashto">Pashto</span>,{' '}
              <span className="lang-tag-urdu">Urdu</span> or{' '}
              <span className="lang-tag-english">English</span>.
            </p>

            {/* Glassmorphic Pill Search Bar */}
            <form className="search-bar-form" onSubmit={handleSearch}>
              <div className="search-bar-glass-wrapper">
                <div className="search-bar-inner">
                  {/* Search Icon */}
                  <div className="search-icon-slot">
                    <Search size={18} className="search-icon" />
                  </div>

                  {/* Input field */}
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search for scholarships, jobs, internships..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search opportunities"
                  />

                  {/* Divider */}
                  <div className="search-vertical-divider" />

                  {/* Location Selector */}
                  <div className="location-select-wrapper">
                    <MapPin size={16} className="location-icon" />
                    <button
                      type="button"
                      className="location-btn"
                      onClick={() => setLocOpen((prev) => !prev)}
                      aria-expanded={locOpen}
                    >
                      <span>{location}</span>
                      <ChevronDown size={14} className="location-chevron" />
                    </button>

                    {locOpen && (
                      <div className="location-dropdown-menu">
                        {LOCATIONS.map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            className={`location-item ${location === loc ? 'active' : ''}`}
                            onClick={() => {
                              setLocation(loc);
                              setLocOpen(false);
                            }}
                          >
                            {loc}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button type="submit" className="search-submit-btn">
                    <ArrowRight size={17} className="btn-arrow" />
                    <span>Search</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Popular Searches Row */}
            <div className="popular-searches-row">
              <span className="popular-label">
                <span className="fire-emoji">🔥</span> Popular Searches:
              </span>
              <div className="popular-tags-list">
                {POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="popular-tag-btn"
                    onClick={() => setQuery(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Pillar Glassmorphism Feature Bar */}
          <div className="features-glass-container">
            <div className="features-glass-bar">
              {/* Pillar 1: Verified Opportunities */}
              <div className="feature-item">
                <div className="feature-icon-wrapper">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M14 2L4 6.5V13C4 19.5 8.3 25.5 14 27C19.7 25.5 24 19.5 24 13V6.5 L14 2Z"
                      fill="#2563EB"
                    />
                    <path
                      d="M10 13.5L12.5 16L18 10.5"
                      stroke="white"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="feature-text-block">
                  <span className="feature-heading">Verified Opportunities</span>
                  <span className="feature-subheading">Trusted and authentic sources</span>
                </div>
              </div>

              <div className="feature-col-divider" />

              {/* Pillar 2: AI-Powered Guidance */}
              <div className="feature-item">
                <div className="feature-icon-wrapper">
                  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M14.5 2L5 14H13L11.5 24L21 12H13L14.5 2Z"
                      fill="url(#boltGrad)"
                    />
                    <defs>
                      <linearGradient id="boltGrad" x1="5" y1="2" x2="21" y2="24" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#93C5FD" />
                        <stop offset="100%" stopColor="#818CF8" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <div className="feature-text-block">
                  <span className="feature-heading">AI-Powered Guidance</span>
                  <span className="feature-subheading">Get personalized advice</span>
                </div>
              </div>

              <div className="feature-col-divider" />

              {/* Pillar 3: Multilingual Support */}
              <div className="feature-item">
                <div className="feature-icon-wrapper">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="14" cy="14" r="11" fill="#3B82F6" />
                    <ellipse cx="14" cy="14" rx="5.5" ry="11" stroke="white" strokeWidth="1.2" />
                    <line x1="3" y1="14" x2="25" y2="14" stroke="white" strokeWidth="1.2" />
                    <line x1="5.5" y1="8" x2="22.5" y2="8" stroke="white" strokeWidth="1" strokeOpacity="0.8" />
                    <line x1="5.5" y1="20" x2="22.5" y2="20" stroke="white" strokeWidth="1" strokeOpacity="0.8" />
                  </svg>
                </div>
                <div className="feature-text-block">
                  <span className="feature-heading">Multilingual Support</span>
                  <span className="feature-subheading">Pashto • Urdu • English</span>
                </div>
              </div>

              <div className="feature-col-divider" />

              {/* Pillar 4: Build a Better Future */}
              <div className="feature-item">
                <div className="feature-icon-wrapper">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="16" width="4" height="9" rx="1" fill="#60A5FA" />
                    <rect x="12" y="11" width="4" height="14" rx="1" fill="#38BDF8" />
                    <rect x="19" y="6" width="4" height="19" rx="1" fill="#818CF8" />
                    <path
                      d="M5 12L12 7L18 10L23 4M23 4H18M23 4V9"
                      stroke="#A78BFA"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="feature-text-block">
                  <span className="feature-heading">Build a Better Future</span>
                  <span className="feature-subheading">Your growth, our mission</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ UNDULATING WAVE TRANSITION ══════════════════ */}
      <div className="wave-transition-layer" aria-hidden="true">
        <svg
          viewBox="0 0 1440 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="wave-svg"
        >
          {/* Subtle back ambient wave */}
          <path
            d="M0,45 C280,85 520,20 820,60 C1120,100 1300,30 1440,55 L1440,90 L0,90 Z"
            fill="#E0E7FF"
            fillOpacity="0.5"
          />
          {/* Mid soft wave */}
          <path
            d="M0,25 C340,70 680,10 1020,55 C1240,80 1360,35 1440,40 L1440,90 L0,90 Z"
            fill="#F1F5F9"
            fillOpacity="0.8"
          />
          {/* Foreground main white wave */}
          <path
            d="M0,15 C360,65 720,5 1080,50 C1260,70 1380,30 1440,35 L1440,90 L0,90 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* ══════════════════ OPPORTUNITY CATEGORIES SECTION ══════════════════ */}
      <section className="categories-section">
        <div className="categories-inner">
          {/* Section Header */}
          <div className="categories-header">
            {/* Pill Eyebrow */}
            <div className="eyebrow-container">
              <span className="eyebrow-line left" />
              <div className="eyebrow-pill">
                <span>Explore Opportunities</span>
              </div>
              <span className="eyebrow-line right" />
            </div>

            {/* Editorial Title */}
            <h2 className="categories-title">
              Opportunities for Every <span className="gradient-dream">Dream</span>
            </h2>

            {/* Subtitle */}
            <p className="categories-subtitle">Find the right opportunity in the right language</p>
          </div>

          {/* 5 Opportunity Cards Grid */}
          <div className="opportunity-cards-row">
            {/* 1. Scholarships */}
            <div className="opportunity-card">
              <div className="card-icon-container cap-glow">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 7L4 15L20 23L36 15L20 7Z" fill="#2563EB" />
                  <path d="M10 18.5V26.5C10 26.5 14.5 31 20 31C25.5 31 30 26.5 30 26.5V18.5" stroke="#1D4ED8" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M36 15V27" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="36" cy="28.5" r="2" fill="#F59E0B" />
                </svg>
              </div>
              <div className="card-text-block">
                <h3 className="card-title">Scholarships</h3>
                <p className="card-subtitle">Fund your education</p>
              </div>
              <button type="button" className="card-action-btn" aria-label="Explore scholarships">
                <ArrowRight size={15} />
              </button>
            </div>

            {/* 2. Internships */}
            <div className="opportunity-card">
              <div className="card-icon-container briefcase-glow">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="6" y="14" width="28" height="19" rx="3.5" fill="#D97706" />
                  <rect x="6" y="14" width="28" height="6" fill="#B45309" />
                  <path d="M15 14V10.5C15 9.1 16.1 8 17.5 8H22.5C23.9 8 25 9.1 25 10.5V14" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
                  <rect x="18" y="19" width="4" height="4" rx="1" fill="#FDE68A" />
                </svg>
              </div>
              <div className="card-text-block">
                <h3 className="card-title">Internships</h3>
                <p className="card-subtitle">Gain experience</p>
              </div>
              <button type="button" className="card-action-btn" aria-label="Explore internships">
                <ArrowRight size={15} />
              </button>
            </div>

            {/* 3. Jobs */}
            <div className="opportunity-card">
              <div className="card-icon-container laptop-glow">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="9" y="10" width="22" height="16" rx="2" fill="#1E293B" stroke="#0284C7" strokeWidth="2" />
                  <rect x="12" y="13" width="16" height="10" fill="#38BDF8" />
                  <path d="M4 27.5C4 26.7 4.7 26 5.5 26H34.5C35.3 26 36 26.7 36 27.5V29C36 29.8 35.3 30.5 34.5 30.5H5.5C4.7 30.5 4 29.8 4 29V27.5Z" fill="#64748B" />
                </svg>
              </div>
              <div className="card-text-block">
                <h3 className="card-title">Jobs</h3>
                <p className="card-subtitle">Find your career</p>
              </div>
              <button type="button" className="card-action-btn" aria-label="Explore jobs">
                <ArrowRight size={15} />
              </button>
            </div>

            {/* 4. Training Programs */}
            <div className="opportunity-card">
              <div className="card-icon-container chart-glow">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="7" y="22" width="6" height="11" rx="1.5" fill="#38BDF8" />
                  <rect x="17" y="15" width="6" height="18" rx="1.5" fill="#2563EB" />
                  <rect x="27" y="9" width="6" height="24" rx="1.5" fill="#10B981" />
                  <path d="M8 17L18 10L27 13L33 6M33 6H27M33 6V12" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="card-text-block">
                <h3 className="card-title">Training Programs</h3>
                <p className="card-subtitle">Develop new skills</p>
              </div>
              <button type="button" className="card-action-btn" aria-label="Explore training programs">
                <ArrowRight size={15} />
              </button>
            </div>

            {/* 5. Other Opportunities */}
            <div className="opportunity-card">
              <div className="card-icon-container star-glow">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M20 5L24.4 14.2L34.5 15.6L27.2 22.5L29 32.5L20 27.6L11 32.5L12.8 22.5L5.5 15.6L15.6 14.2L20 5Z"
                    fill="url(#starGrad)"
                  />
                  <defs>
                    <linearGradient id="starGrad" x1="5.5" y1="5" x2="34.5" y2="32.5" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FBBF24" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className="card-text-block">
                <h3 className="card-title">Other Opportunities</h3>
                <p className="card-subtitle">Explore more</p>
              </div>
              <button type="button" className="card-action-btn" aria-label="Explore other opportunities">
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Centered Scroll Indicator */}
          <div className="scroll-indicator-container">
            <button type="button" className="scroll-down-btn" aria-label="Scroll down">
              <ArrowDown size={18} className="scroll-icon" />
            </button>
          </div>
        </div>
      </section>

      {/* Floating AI Assistant Chat Button */}
      <button type="button" className="floating-chat-btn" aria-label="Open AI Assistant">
        <MessageCircle size={24} className="chat-icon" />
      </button>
    </div>
  );
};
