import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileApi, type Profile } from '../api/client';
import { AppShell } from '../components/layout/AppShell';
import { OpportunityCard, type OpportunityItem } from '../components/opportunities/OpportunityCard';
import { Icon } from '../components/common/Icon';

const SAMPLE_OPPORTUNITIES: OpportunityItem[] = [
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

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const p = await profileApi.getMyProfile();
        setProfile(p);
      } catch {
        // Unsaved profile is fine, will prompt user to complete
      }
    }
    load();
  }, []);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Learner';

  // Calculate profile strength
  let strength = 20; // Base account created
  if (profile?.education_level) strength += 20;
  if (profile?.institution) strength += 15;
  if (profile?.cgpa) strength += 15;
  if (profile?.province) strength += 15;
  if (profile?.skills && profile.skills.length > 0) strength += 15;
  strength = Math.min(100, strength);

  const trackerItems = [
    { title: 'National Bank — Graduate Trainee', status: 'Documents ready', progress: '75%' },
    { title: 'Punjab Skills Programme', status: 'Application submitted', progress: '100%' },
    { title: 'HEC Scholarship', status: 'Not started', progress: '20%' },
  ];

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>OVERVIEW · ACCESSAI</span>
          <h1>Good morning, {displayName}.</h1>
          <p>Opportunities matched to your profile and educational background.</p>
        </div>
        <button
          type="button"
          className="primary small"
          onClick={() => navigate('/search')}
        >
          Find opportunities <Icon name="arrow" />
        </button>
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
          <strong>Phase 1 Preview:</strong> Application tracking items and opportunity matches below show Figma design mockups. Profile strength is calculated dynamically from your live profile data. Full matching will connect in Phase 2.
        </span>
      </div>

      <section className="dashboard-grid">
        <div className="profile-progress card">
          <div>
            <small>PROFILE STRENGTH</small>
            <strong>{strength}%</strong>
          </div>
          <div className="progress">
            <i style={{ width: `${strength}%` }} />
          </div>
          <p>
            {strength === 100
              ? 'Your profile is complete! Recommendations are highly targeted.'
              : 'Add your skills, CGPA and location to improve recommendations.'}
          </p>
          <button
            type="button"
            className="text-button"
            onClick={() => navigate('/profile')}
          >
            {strength === 100 ? 'View profile' : 'Complete profile'} <Icon name="arrow" size={17} />
          </button>
        </div>

        <div className="quick-search card">
          <span className="icon-tile">
            <Icon name="search" />
          </span>
          <div>
            <h3>What are you looking for?</h3>
            <p>Search across verified opportunities.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/search')}
            aria-label="Search opportunities"
          >
            <Icon name="arrow" />
          </button>
        </div>
      </section>

      <div className="section-title">
        <div>
          <h2>Recommended for you</h2>
          <p>Based on your education, interests and location</p>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => navigate('/search')}
        >
          View all <Icon name="arrow" size={17} />
        </button>
      </div>

      <div className="result-grid">
        {SAMPLE_OPPORTUNITIES.slice(0, 3).map((item, i) => (
          <OpportunityCard
            key={item.title}
            item={item}
            index={i}
            onClick={() => navigate('/details')}
          />
        ))}
      </div>

      <div className="dashboard-lower">
        <section>
          <div className="section-title">
            <div>
              <h2>Application tracker</h2>
              <p>Keep your progress moving</p>
            </div>
          </div>
          <div className="application-list card">
            {trackerItems.map((item) => (
              <div key={item.title}>
                <span className="app-dot" />
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.status}</small>
                </div>
                <div className="mini-progress">
                  <i style={{ width: item.progress }} />
                </div>
                <b>{item.progress}</b>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="section-title">
            <div>
              <h2>Recently added</h2>
              <p>Fresh opportunities, verified daily</p>
            </div>
          </div>
          <div className="recent card">
            {SAMPLE_OPPORTUNITIES.slice(1, 4).map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => navigate('/details')}
              >
                <span>{item.type.slice(0, 1)}</span>
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    {item.org} · {item.deadline}
                  </small>
                </div>
                <Icon name="arrow" size={17} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
};
