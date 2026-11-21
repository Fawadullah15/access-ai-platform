import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/common/Icon';
import {
  bookmarksApi,
  applicationsApi,
  type SavedOpportunity,
  type ApplicationTracking,
} from '../api/client';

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

function formatStatusLabel(status: string): string {
  return status
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export const SavedPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'saved' | 'applications'>('saved');

  const [savedList, setSavedList] = useState<SavedOpportunity[]>([]);
  const [appList, setAppList] = useState<ApplicationTracking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [saved, apps] = await Promise.all([
        bookmarksApi.listSaved(),
        applicationsApi.list(),
      ]);
      setSavedList(saved);
      setAppList(apps);
    } catch (err: any) {
      setError(err?.message || 'Failed to load your saved items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRemoveSaved = async (opportunityId: string, title?: string) => {
    try {
      await bookmarksApi.remove(opportunityId);
      setSavedList((prev) => prev.filter((item) => item.opportunity_id !== opportunityId));
      setActionMessage(`Removed "${title || 'opportunity'}" from saved items.`);
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      setActionMessage(err?.message || 'Failed to remove saved item.');
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const handleUpdateAppStatus = async (appId: string, newStatus: string) => {
    try {
      const updated = await applicationsApi.update(appId, { status: newStatus });
      setAppList((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      setActionMessage(`Application status updated to "${formatStatusLabel(newStatus)}".`);
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      setActionMessage(err?.message || 'Failed to update application status.');
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const handleDeleteApp = async (appId: string, title?: string) => {
    try {
      await applicationsApi.delete(appId);
      setAppList((prev) => prev.filter((a) => a.id !== appId));
      setActionMessage(`Removed "${title || 'application'}" from tracking.`);
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      setActionMessage(err?.message || 'Failed to remove application.');
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>YOUR OPPORTUNITIES</span>
          <h1>Saved & applications.</h1>
          <p>Track your saved bookmarks, active application progress, and deadlines in one place.</p>
        </div>
      </div>

      {actionMessage && (
        <div
          style={{
            padding: '10px 16px',
            background: 'rgba(13, 139, 104, 0.1)',
            border: '1px solid rgba(13, 139, 104, 0.3)',
            borderRadius: '8px',
            color: '#0d472d',
            fontSize: '13px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Icon name="check" size={16} />
          <span>{actionMessage}</span>
        </div>
      )}

      <div className="tabs">
        <button
          type="button"
          className={tab === 'saved' ? 'active' : ''}
          onClick={() => setTab('saved')}
        >
          Saved opportunities ({savedList.length})
        </button>
        <button
          type="button"
          className={tab === 'applications' ? 'active' : ''}
          onClick={() => setTab('applications')}
        >
          Active applications ({appList.length})
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
          <div className="animate-spin" style={{ width: '32px', height: '32px', border: '3px solid #cbd5e1', borderTopColor: '#0d8b68', borderRadius: '50%', margin: '0 auto 16px' }} />
          <p>Loading your opportunities...</p>
        </div>
      ) : error ? (
        <div style={{ padding: '30px', textAlign: 'center', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b' }}>
          <p>{error}</p>
          <button type="button" className="primary small" style={{ marginTop: '12px' }} onClick={loadData}>
            Retry
          </button>
        </div>
      ) : tab === 'saved' ? (
        <div className="saved-list">
          {savedList.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', background: 'white', border: '1px solid var(--line)', borderRadius: '12px' }}>
              <Icon name="bookmark" size={32} />
              <h3 style={{ margin: '16px 0 8px', fontSize: '18px' }}>No saved opportunities yet</h3>
              <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px' }}>
                Bookmark scholarships, jobs, or training programmes you find while searching to review them anytime.
              </p>
              <button type="button" className="primary small" onClick={() => navigate('/search')}>
                Browse Opportunities
              </button>
            </div>
          ) : (
            savedList.map((item) => {
              const opp = item.opportunity;
              const orgInitials = opp?.organization
                ? opp.organization.split(' ').map((w) => w[0]).filter(Boolean).slice(0, 2).join('')
                : 'OP';
              return (
                <div key={item.id} className="saved-row card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                    <div className="org-mark mark-0" style={{ width: '40px', height: '40px', fontSize: '12px', flexShrink: 0 }}>
                      {orgInitials}
                    </div>
                    <div>
                      <span className="type-badge" style={{ fontSize: '11px', padding: '2px 8px' }}>
                        {opp?.opportunity_type ? opp.opportunity_type.toUpperCase() : 'OPPORTUNITY'}
                      </span>
                      <h3
                        style={{ margin: '4px 0', fontSize: '15px', cursor: 'pointer', color: 'var(--ink)' }}
                        onClick={() => navigate(`/opportunities/${item.opportunity_id}`)}
                      >
                        {opp?.title || 'Opportunity #' + item.opportunity_id.slice(0, 8)}
                      </h3>
                      <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                        {opp?.organization || 'Official Offering'} · {opp?.province || 'All Pakistan'}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      className="primary small"
                      onClick={() => navigate(`/opportunities/${item.opportunity_id}`)}
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      className="secondary small"
                      style={{ color: '#991b1b', borderColor: '#fca5a5' }}
                      onClick={() => handleRemoveSaved(item.opportunity_id, opp?.title)}
                      title="Remove from saved"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="tracker-table card" style={{ padding: '20px', overflowX: 'auto' }}>
          {appList.length === 0 ? (
            <div style={{ padding: '50px 20px', textAlign: 'center' }}>
              <Icon name="check" size={32} />
              <h3 style={{ margin: '16px 0 8px', fontSize: '18px' }}>No tracked applications</h3>
              <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '420px', margin: '0 auto 20px' }}>
                Start tracking an application from its details page to keep your submissions, interview stages, and notes organized.
              </p>
              <button type="button" className="primary small" onClick={() => navigate('/search')}>
                Find Opportunities to Track
              </button>
            </div>
          ) : (
            <>
              <div className="table-head" style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr auto', paddingBottom: '12px', borderBottom: '1px solid var(--line)', fontSize: '12px', fontWeight: 600, color: '#64748b' }}>
                <div>OPPORTUNITY</div>
                <div>STATUS</div>
                <div>PROGRESS</div>
                <div>DEADLINE</div>
                <div>ACTIONS</div>
              </div>
              <div className="table-body">
                {appList.map((app) => {
                  const opp = app.opportunity;
                  const progressPct = getProgressPercent(app.status);
                  return (
                    <div
                      key={app.id}
                      className="table-row"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '2fr 1.5fr 1fr 1fr auto',
                        alignItems: 'center',
                        padding: '16px 0',
                        borderBottom: '1px solid var(--line)',
                        fontSize: '13px',
                      }}
                    >
                      <div>
                        <strong
                          style={{ cursor: 'pointer', color: 'var(--ink)' }}
                          onClick={() => navigate(`/opportunities/${app.opportunity_id}`)}
                        >
                          {opp?.title || 'Tracked Opportunity'}
                        </strong>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>
                          {opp?.organization || 'Authentic Source'}
                        </p>
                      </div>

                      <div>
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '6px',
                            border: '1px solid var(--line)',
                            fontSize: '12px',
                            fontWeight: 600,
                            background: '#f8fafc',
                          }}
                        >
                          <option value="draft">Draft</option>
                          <option value="preparing">Preparing Documents</option>
                          <option value="submitted">Submitted</option>
                          <option value="under_review">Under Review</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="accepted">Accepted</option>
                          <option value="rejected">Rejected</option>
                          <option value="withdrawn">Withdrawn</option>
                        </select>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ flex: 1, height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: progressPct, height: '100%', background: '#0d8b68' }} />
                          </div>
                          <span style={{ fontSize: '11px', color: '#64748b', width: '28px' }}>{progressPct}</span>
                        </div>
                      </div>

                      <div style={{ fontSize: '12px', color: '#475569' }}>
                        {opp?.application_deadline || 'Open'}
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => handleDeleteApp(app.id, opp?.title)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#991b1b',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
};
