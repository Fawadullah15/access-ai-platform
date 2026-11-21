import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { SearchBox } from '../components/opportunities/SearchBox';
import { OpportunityCard, type OpportunityItem } from '../components/opportunities/OpportunityCard';

const OPPORTUNITY_RESULTS: OpportunityItem[] = [
  {
    type: 'Scholarship',
    title: 'HEC Need-Based Scholarship 2025',
    org: 'Higher Education Commission',
    place: 'All Pakistan',
    deadline: '18 days left',
    match: 'Strong match',
  },
  {
    type: 'Internship',
    title: 'Digital Pakistan Summer Internship',
    org: 'Ministry of IT & Telecom',
    place: 'Islamabad · Hybrid',
    deadline: '12 days left',
    match: 'Eligible',
  },
  {
    type: 'Training',
    title: 'Women in Technology Bootcamp',
    org: 'PSEB & TechLift',
    place: 'Lahore',
    deadline: '24 days left',
    match: 'Strong match',
  },
  {
    type: 'Job',
    title: 'Graduate Trainee Programme',
    org: 'National Bank of Pakistan',
    place: 'Multiple cities',
    deadline: '31 days left',
    match: 'Review criteria',
  },
  {
    type: 'Scholarship',
    title: 'PEEF Special Quota Educational Scholarships',
    org: 'Punjab Educational Endowment Fund',
    place: 'Punjab',
    deadline: '15 days left',
    match: 'Eligible',
  },
  {
    type: 'Internship',
    title: 'State Bank of Pakistan Summer Internship',
    org: 'State Bank of Pakistan',
    place: 'Karachi · Onsite',
    deadline: '21 days left',
    match: 'Strong match',
  },
];

export const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [filtersOpen, setFiltersOpen] = useState(false);

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>OPPORTUNITY DISCOVERY</span>
          <h1>Find what fits you.</h1>
          <p>Search opportunities from across Pakistan.</p>
        </div>
      </div>

      <div
        style={{
          padding: '10px 16px',
          background: 'rgba(59, 130, 246, 0.08)',
          border: '1px solid rgba(59, 130, 246, 0.25)',
          borderRadius: '10px',
          color: '#1e40af',
          fontSize: '13px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span style={{ fontSize: '16px' }}>ℹ️</span>
        <span>
          <strong>Design Preview:</strong> The opportunity listings below represent Figma catalog mockups for interface testing. Real-time opportunity ingestion, web scraping, and live status verification will be connected in Phase 2.
        </span>
      </div>

      <SearchBox compact initialQuery={query} />

      <div className="results-layout">
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <div>
            <strong>Filters</strong>
            <button type="button">Clear all</button>
          </div>

          <fieldset>
            <legend>Opportunity type</legend>
            {['Scholarships', 'Internships', 'Jobs', 'Training programmes'].map((item) => (
              <label key={item}>
                <input type="checkbox" /> <span>{item}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Province</legend>
            {['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'All Pakistan'].map((item) => (
              <label key={item}>
                <input type="checkbox" /> <span>{item}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Education level</legend>
            {['Intermediate', 'Undergraduate', 'Graduate', 'Postgraduate'].map((item) => (
              <label key={item}>
                <input type="checkbox" /> <span>{item}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Deadline</legend>
            {['Next 7 days', 'Next 30 days', 'Any time'].map((item) => (
              <label key={item}>
                <input type="checkbox" /> <span>{item}</span>
              </label>
            ))}
          </fieldset>
        </aside>

        <section className="results">
          <div className="results-bar">
            <div>
              <button
                type="button"
                className="filter-toggle"
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                Filters
              </button>
              <strong>{OPPORTUNITY_RESULTS.length} opportunities</strong>
              <span>matched to your search</span>
            </div>
            <select aria-label="Sort order">
              <option>Best match</option>
              <option>Deadline soonest</option>
              <option>Newest first</option>
            </select>
          </div>

          {OPPORTUNITY_RESULTS.map((item, i) => (
            <OpportunityCard
              key={`${item.title}-${i}`}
              item={item}
              index={i}
              onClick={() => navigate('/details')}
            />
          ))}
        </section>
      </div>
    </AppShell>
  );
};
