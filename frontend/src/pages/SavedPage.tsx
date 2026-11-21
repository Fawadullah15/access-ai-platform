import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/common/Icon';
import type { OpportunityItem } from '../components/opportunities/OpportunityCard';

const SAVED_ITEMS: OpportunityItem[] = [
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
];

const APPLICATION_ITEMS = [
  {
    title: 'HEC Need-Based Scholarship',
    org: 'Higher Education Commission',
    status: 'Preparing',
    progress: '55%',
    deadline: '13 June 2025',
  },
  {
    title: 'Punjab Skills Programme',
    org: 'PSDF Punjab',
    status: 'Submitted',
    progress: '100%',
    deadline: '28 May 2025',
  },
  {
    title: 'National Bank — Graduate Trainee',
    org: 'National Bank of Pakistan',
    status: 'Shortlisted',
    progress: '80%',
    deadline: '30 June 2025',
  },
];

export const SavedPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'saved' | 'applications'>('saved');

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>YOUR OPPORTUNITIES</span>
          <h1>Saved & applications.</h1>
          <p>Keep important deadlines and next steps in one place.</p>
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
          <strong>Design Preview:</strong> Saved bookmarks and application progress cards show Figma design system mockups. User-specific persistent bookmarks and tracker database tables will be connected in Phase 2.
        </span>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={tab === 'saved' ? 'active' : ''}
          onClick={() => setTab('saved')}
        >
          Saved <span>{SAVED_ITEMS.length}</span>
        </button>
        <button
          type="button"
          className={tab === 'applications' ? 'active' : ''}
          onClick={() => setTab('applications')}
        >
          Applications <span>{APPLICATION_ITEMS.length}</span>
        </button>
      </div>

      {tab === 'saved' ? (
        <div className="saved-list">
          {SAVED_ITEMS.map((item, i) => {
            const orgInitials = item.org
              .split(' ')
              .map((w) => w[0])
              .filter(Boolean)
              .slice(0, 2)
              .join('');

            return (
              <div className="saved-row card" key={item.title}>
                <div className={`org-mark mark-${i % 4}`}>{orgInitials}</div>
                <div className="saved-info">
                  <span className="type-badge">{item.type}</span>
                  <h3>{item.title}</h3>
                  <p>
                    {item.org} · {item.place}
                  </p>
                </div>
                <div className="saved-deadline">
                  <small>DEADLINE</small>
                  <strong>{item.deadline}</strong>
                </div>
                <span
                  className={
                    item.match === 'Review criteria' ? 'match review' : 'match'
                  }
                >
                  {item.match}
                </span>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => navigate('/details')}
                >
                  View <Icon name="arrow" size={16} />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="tracker-table card">
          <div className="table-head">
            <span>Opportunity</span>
            <span>Status</span>
            <span>Progress</span>
            <span>Deadline</span>
            <span />
          </div>
          {APPLICATION_ITEMS.map((item) => (
            <div className="table-row" key={item.title}>
              <span>
                <strong>{item.title}</strong>
                <small>{item.org}</small>
              </span>
              <span className="status">{item.status}</span>
              <span>
                <div className="mini-progress">
                  <i style={{ width: item.progress }} />
                </div>
              </span>
              <span>{item.deadline}</span>
              <button type="button" aria-label="More actions">
                •••
              </button>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
};
