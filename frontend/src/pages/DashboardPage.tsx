import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  profileApi,
  opportunitiesApi,
  applicationsApi,
  bookmarksApi,
  type Profile,
  type OpportunitySummary,
  type ApplicationTracking,
} from '../api/client';
import { AppShell } from '../components/layout/AppShell';
import { OpportunityCard, type OpportunityItem } from '../components/opportunities/OpportunityCard';
import { Icon } from '../components/common/Icon';

function formatDaysRemaining(deadlineStr: string): string {
  try {
    const deadline = new Date(deadlineStr);
    const now = new Date();
    const diffDays = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'Deadline passed';
    if (diffDays === 0) return 'Closes today';
    if (diffDays === 1) return '1 day left';
    return `${diffDays} days left`;
  } catch {
    return deadlineStr;
  }
}

function getProgressPercent(status: string): string {
  switch (status) {
    case 'draft':
      return '15%';
    case 'preparing':
      return '45%';
    case 'submitted':
      return '70%';
    case 'under_review':
      return '85%';
    case 'shortlisted':
      return '90%';
    case 'accepted':
    case 'rejected':
    case 'withdrawn':
      return '100%';
    default:
      return '30%';
  }
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [opportunities, setOpportunities] = useState<OpportunitySummary[]>([]);
  const [applications, setApplications] = useState<ApplicationTracking[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [profRes, oppsRes, appsRes, savedRes] = await Promise.allSettled([
          profileApi.getMyProfile(),
          opportunitiesApi.search({ page_size: 6 }),
          applicationsApi.list(),
          bookmarksApi.listSaved(),
        ]);

        if (profRes.status === 'fulfilled') {
          setProfile(profRes.value);
        }
        if (oppsRes.status === 'fulfilled') {
          setOpportunities(oppsRes.value.items);
        }
        if (appsRes.status === 'fulfilled') {
          setApplications(appsRes.value);
        }
        if (savedRes.status === 'fulfilled') {
          setSavedIds(new Set(savedRes.value.map((s) => s.opportunity_id)));
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Learner';

  // Calculate profile strength dynamically
  let strength = 20; // Base account created
  if (profile?.education_level) strength += 15;
  if (profile?.institution) strength += 10;
  if (profile?.cgpa) strength += 10;
  if (profile?.province) strength += 10;
  if (profile?.district || profile?.domicile) strength += 10;
  if (profile?.income_bracket || profile?.monthly_household_income) strength += 10;
  if (profile?.skills && profile.skills.length > 0) strength += 15;
  strength = Math.min(100, strength);

  const handleSaveToggle = async (oppId: string) => {
    try {
      if (savedIds.has(oppId)) {
        await bookmarksApi.remove(oppId);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(oppId);
          return next;
        });
      } else {
        await bookmarksApi.save({ opportunity_id: oppId });
        setSavedIds((prev) => new Set(prev).add(oppId));
      }
    } catch {
      // Graceful ignore
    }
  };

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>OVERVIEW · ACCESSAI</span>
          <h1>Good morning, {displayName}.</h1>
          <p>Verified opportunities tailored to your educational background and goals.</p>
        </div>
        <button
          type="button"
          className="primary small"
          onClick={() => navigate('/search')}
        >
          Find opportunities <Icon name="arrow" />
        </button>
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
            {strength >= 80
              ? 'Your profile is thorough! Eligibility matching is operating at maximum accuracy.'
              : 'Add your education, CGPA, and region to unlock automated eligibility checks.'}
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
            <p>Search across verified scholarships, jobs, and internships.</p>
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
          <h2>Verified for you</h2>
          <p>Official opportunities from accredited organizations</p>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => navigate('/search')}
        >
          View all <Icon name="arrow" size={17} />
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
          <p>Loading opportunities...</p>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="card" style={{ padding: '30px', textAlign: 'center' }}>
          <p>No active opportunities found at this time.</p>
        </div>
      ) : (
        <div className="result-grid">
          {opportunities.slice(0, 3).map((opp, i) => {
            const item: OpportunityItem = {
              id: opp.id,
              type: opp.opportunity_type.charAt(0).toUpperCase() + opp.opportunity_type.slice(1),
              title: opp.title,
              org: opp.organization,
              place: opp.province || 'All Pakistan',
              deadline: formatDaysRemaining(opp.application_deadline),
              match: opp.verification_status === 'verified' ? 'Verified Source' : 'Authentic',
            };
            return (
              <OpportunityCard
                key={opp.id}
                item={item}
                index={i}
                onClick={() => navigate(`/opportunities/${opp.id}`)}
                onSave={() => handleSaveToggle(opp.id)}
              />
            );
          })}
        </div>
      )}

      <div className="dashboard-lower">
        <section>
          <div className="section-title">
            <div>
              <h2>Application tracker</h2>
              <p>Keep your submissions and deadlines moving</p>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => navigate('/saved')}
            >
              View all <Icon name="arrow" size={17} />
            </button>
          </div>
          <div className="application-list card">
            {applications.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                <p style={{ margin: 0, fontSize: '13px' }}>No active applications tracked yet.</p>
                <button
                  type="button"
                  className="primary small"
                  style={{ marginTop: '12px' }}
                  onClick={() => navigate('/search')}
                >
                  Track an Opportunity
                </button>
              </div>
            ) : (
              applications.slice(0, 4).map((app) => {
                const pct = getProgressPercent(app.status);
                return (
                  <div
                    key={app.id}
                    onClick={() => navigate(`/opportunities/${app.opportunity_id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <span className="app-dot" />
                    <div>
                      <strong>{app.opportunity?.title || 'Tracked Application'}</strong>
                      <small>{app.status.replace('_', ' ').toUpperCase()}</small>
                    </div>
                    <div className="mini-progress">
                      <i style={{ width: pct }} />
                    </div>
                    <b>{pct}</b>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section>
          <div className="section-title">
            <div>
              <h2>Recently added</h2>
              <p>Fresh opportunities, verified with authentic sources</p>
            </div>
          </div>
          <div className="recent card">
            {opportunities.slice(1, 4).map((opp) => (
              <button
                key={opp.id}
                type="button"
                onClick={() => navigate(`/opportunities/${opp.id}`)}
              >
                <span>{opp.opportunity_type.slice(0, 1).toUpperCase()}</span>
                <div>
                  <strong>{opp.title}</strong>
                  <small>
                    {opp.organization} · {formatDaysRemaining(opp.application_deadline)}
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
