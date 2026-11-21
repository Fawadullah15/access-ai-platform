import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { SearchBox } from '../components/opportunities/SearchBox';
import { Icon } from '../components/common/Icon';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const categories = [
    { no: '01', title: 'Scholarships', desc: 'Fund your education', stat: 'PKR 12.4B in funding' },
    { no: '02', title: 'Internships', desc: 'Build real experience', stat: '386 openings' },
    { no: '03', title: 'Jobs', desc: 'Find your next role', stat: '1,240 roles' },
    { no: '04', title: 'Training', desc: 'Develop in-demand skills', stat: '214 programmes' },
    { no: '05', title: 'Other opportunities', desc: 'Competitions, grants & more', stat: 'Updated daily' },
  ];

  const popularSearches = ['Scholarships', 'Government jobs', 'Internships', 'Study abroad'];

  const trustItems = [
    { icon: 'check', title: 'Verified opportunities', sub: 'Sourced from trusted institutions' },
    { icon: 'spark', title: 'AI-powered guidance', sub: 'Advice tailored to your profile' },
    { icon: 'globe', title: 'Multilingual support', sub: 'English · اردو · پښتو' },
    { icon: 'arrow', title: 'A clearer path forward', sub: 'From discovery to application' },
  ];

  const impactMetrics = [
    { value: '8,400+', label: 'Verified opportunities' },
    { value: '128K', label: 'Learners supported' },
    { value: '72%', label: 'Find a strong match' },
    { value: '3', label: 'Languages supported' },
  ];

  return (
    <div className="home-page">
      {/* ══════════════════ HERO SECTION ══════════════════ */}
      <section className="hero">
        <Header overlay />
        <div className="hero-shade" />

        <div className="hero-content">
          <div className="eyebrow">
            <i /> Pakistan's trusted opportunity platform
          </div>

          <h1>
            Your gateway to
            <br />
            better <em>opportunities.</em>
          </h1>

          <p>
            Discover scholarships, internships, jobs and training — intelligently
            matched to your profile, in your language.
          </p>

          <SearchBox />

          <div className="popular">
            <span>Popular searches</span>
            {popularSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Pillar Trust Strip */}
        <div className="trust-strip">
          {trustItems.map((item) => (
            <div className="trust-item" key={item.title}>
              <span>
                <Icon name={item.icon} size={25} />
              </span>
              <div>
                <strong>{item.title}</strong>
                <small>{item.sub}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ OPPORTUNITIES CATEGORIES ══════════════════ */}
      <section className="opportunities-section">
        <div className="section-kicker">Explore opportunities</div>
        <div className="section-heading">
          <div>
            <h2>
              Opportunity is for <em>everyone.</em>
            </h2>
            <p>
              One place to find the right next step, in the language you
              understand best.
            </p>
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => navigate('/search')}
          >
            Browse all opportunities <Icon name="arrow" />
          </button>
        </div>

        <div className="category-grid">
          {categories.map((cat) => (
            <button
              key={cat.title}
              type="button"
              className="category-card"
              onClick={() => navigate(`/search?type=${encodeURIComponent(cat.title)}`)}
            >
              <span className="category-no">{cat.no}</span>
              <div>
                <h3>{cat.title}</h3>
                <p>{cat.desc}</p>
                <small>{cat.stat}</small>
              </div>
              <span className="circle-arrow">
                <Icon name="arrow" size={18} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ══════════════════ IMPACT METRICS ══════════════════ */}
      <section className="impact">
        <p className="section-kicker">Built for Pakistan</p>
        <h2>
          Clarity, confidence and access
          <br />
          at every step.
        </h2>
        <div className="impact-grid">
          {impactMetrics.map((metric) => (
            <div key={metric.label}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════ FOOTER ══════════════════ */}
      <Footer />
    </div>
  );
};
