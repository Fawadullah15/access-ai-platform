import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/common/Icon';
import {
  adminApi,
  type OpportunityDetail,
  type OpportunitySource,
  type AdminAuditLog,
} from '../api/client';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'opportunities' | 'sources' | 'audit'>('opportunities');
  const [opportunities, setOpportunities] = useState<OpportunityDetail[]>([]);
  const [sources, setSources] = useState<OpportunitySource[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Modal / Action states
  const [selectedOpp, setSelectedOpp] = useState<OpportunityDetail | null>(null);
  const [modalMode, setModalMode] = useState<'verify' | 'reject' | 'create' | null>(null);
  const [notesInput, setNotesInput] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  // New Opportunity form state
  const [newTitle, setNewTitle] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newCategory, setNewCategory] = useState('scholarship');
  const [newType, setNewType] = useState('scholarship');
  const [newDeadline, setNewDeadline] = useState('2026-12-31');
  const [newProvince, setNewProvince] = useState('All Pakistan');
  const [newShortDesc, setNewShortDesc] = useState('');
  const [newAppUrl, setNewAppUrl] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'opportunities') {
        const res = await adminApi.listOpportunities({
          status: statusFilter === 'all' ? undefined : statusFilter,
          page_size: 50,
        });
        setOpportunities(res.items);
      } else if (activeTab === 'sources') {
        const res = await adminApi.listSources();
        setSources(res);
      } else if (activeTab === 'audit') {
        const res = await adminApi.getAuditLogs({ limit: 50 });
        setAuditLogs(res);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load administrative data.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, statusFilter]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadData();
    }
  }, [user, loadData]);

  if (!user || user.role !== 'admin') {
    return (
      <AppShell>
        <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center', padding: '40px 20px', background: 'white', borderRadius: '12px', border: '1px solid var(--line)' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>🔒</div>
          <h2 style={{ fontSize: '22px', margin: '0 0 12px' }}>Administrative Access Required</h2>
          <p style={{ color: '#64748b', fontSize: '14px', lineHeight: 1.5, marginBottom: '24px' }}>
            This portal is restricted to authorized AccessAI administrative officers for source verification, rule authoring, and opportunity lifecycle governance.
          </p>
          <button type="button" className="primary" onClick={() => navigate('/login')}>
            Sign In with Admin Account
          </button>
        </div>
      </AppShell>
    );
  }

  const handleVerifySubmit = async () => {
    if (!selectedOpp) return;
    try {
      await adminApi.verify(selectedOpp.id, {
        trust_status: 'verified',
        verification_notes: notesInput || 'Official verification completed via administrative portal.',
      });
      setActionNotice(`Opportunity "${selectedOpp.title}" verified and published.`);
      setModalMode(null);
      setSelectedOpp(null);
      setNotesInput('');
      loadData();
      setTimeout(() => setActionNotice(null), 3500);
    } catch (err: any) {
      setError(err?.message || 'Failed to verify opportunity.');
    }
  };

  const handleRejectSubmit = async () => {
    if (!selectedOpp) return;
    try {
      await adminApi.reject(selectedOpp.id, {
        reason: rejectionReason || 'Failed verification standards.',
      });
      setActionNotice(`Opportunity "${selectedOpp.title}" marked as rejected.`);
      setModalMode(null);
      setSelectedOpp(null);
      setRejectionReason('');
      loadData();
      setTimeout(() => setActionNotice(null), 3500);
    } catch (err: any) {
      setError(err?.message || 'Failed to reject opportunity.');
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createOpportunity({
        title: newTitle,
        organization: newOrg,
        category: newCategory,
        opportunity_type: newType,
        short_description: newShortDesc,
        full_description: newShortDesc,
        application_deadline: newDeadline,
        province: newProvince === 'All Pakistan' ? null : newProvince,
        official_application_url: newAppUrl || 'https://hec.gov.pk',
        official_source_url: newSourceUrl || 'https://hec.gov.pk',
        verification_status: 'pending_review',
        is_active: true,
        rules: [],
      });
      setActionNotice(`New opportunity "${newTitle}" created in pending review state.`);
      setModalMode(null);
      setNewTitle('');
      setNewOrg('');
      setNewShortDesc('');
      loadData();
      setTimeout(() => setActionNotice(null), 3500);
    } catch (err: any) {
      setError(err?.message || 'Failed to create opportunity.');
    }
  };

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>ADMINISTRATION · GOVERNANCE</span>
          <h1>Opportunity Operations & Source Registry</h1>
          <p>Manage verified opportunities, review submissions, and audit institutional sources.</p>
        </div>
        {activeTab === 'opportunities' && (
          <button
            type="button"
            className="primary small"
            onClick={() => setModalMode('create')}
          >
            + Create Opportunity
          </button>
        )}
      </div>

      {actionNotice && (
        <div
          style={{
            padding: '12px 16px',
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
          <span>{actionNotice}</span>
        </div>
      )}

      {error && (
        <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b', fontSize: '13px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div className="tabs">
        <button
          type="button"
          className={activeTab === 'opportunities' ? 'active' : ''}
          onClick={() => setActiveTab('opportunities')}
        >
          Opportunities Catalog
        </button>
        <button
          type="button"
          className={activeTab === 'sources' ? 'active' : ''}
          onClick={() => setActiveTab('sources')}
        >
          Source Registry ({sources.length})
        </button>
        <button
          type="button"
          className={activeTab === 'audit' ? 'active' : ''}
          onClick={() => setActiveTab('audit')}
        >
          Audit Logs
        </button>
      </div>

      {activeTab === 'opportunities' && (
        <div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', margin: '16px 0' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Filter by Status:</span>
            {['all', 'verified', 'pending_review', 'draft', 'rejected', 'expired'].map((st) => (
              <button
                key={st}
                type="button"
                className={`pagination-btn ${statusFilter === st ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '12px', textTransform: 'capitalize' }}
                onClick={() => setStatusFilter(st)}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Loading records...</p>
          ) : opportunities.length === 0 ? (
            <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
              <p>No opportunities match status "{statusFilter}".</p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>TITLE & ORGANIZATION</th>
                  <th>TYPE</th>
                  <th>DEADLINE</th>
                  <th>STATUS</th>
                  <th>RULES</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.map((opp) => (
                  <tr key={opp.id}>
                    <td>
                      <strong style={{ display: 'block', color: 'var(--ink)' }}>{opp.title}</strong>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>{opp.organization} · {opp.province || 'All Pakistan'}</span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{opp.opportunity_type}</td>
                    <td>{opp.application_deadline}</td>
                    <td>
                      <span className={`admin-status-badge ${opp.verification_status}`}>
                        {opp.verification_status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>{opp.rules?.length || 0} rules</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {opp.verification_status !== 'verified' && (
                          <button
                            type="button"
                            className="primary small"
                            style={{ padding: '3px 8px', fontSize: '11px' }}
                            onClick={() => {
                              setSelectedOpp(opp);
                              setModalMode('verify');
                            }}
                          >
                            Verify & Publish
                          </button>
                        )}
                        {opp.verification_status !== 'rejected' && (
                          <button
                            type="button"
                            className="secondary small"
                            style={{ padding: '3px 8px', fontSize: '11px', color: '#991b1b', borderColor: '#fca5a5' }}
                            onClick={() => {
                              setSelectedOpp(opp);
                              setModalMode('reject');
                            }}
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          className="secondary small"
                          style={{ padding: '3px 8px', fontSize: '11px' }}
                          onClick={() => navigate(`/opportunities/${opp.id}`)}
                        >
                          View Live
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'sources' && (
        <div>
          {loading ? (
            <p style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Loading source registry...</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ORGANIZATION NAME</th>
                  <th>OFFICIAL DOMAIN</th>
                  <th>SOURCE TYPE</th>
                  <th>TRUST STATUS</th>
                  <th>LAST CHECKED</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.organization_name}</strong>
                    </td>
                    <td>
                      <a href={s.official_website} target="_blank" rel="noopener noreferrer" style={{ color: '#0d8b68', textDecoration: 'underline' }}>
                        {s.domain}
                      </a>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{s.source_type}</td>
                    <td>
                      <span className="admin-status-badge verified">{s.trust_status}</span>
                    </td>
                    <td>{s.last_checked_at ? new Date(s.last_checked_at).toLocaleDateString() : 'Active'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'audit' && (
        <div>
          {loading ? (
            <p style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>Loading audit logs...</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>TIMESTAMP</th>
                  <th>ACTION</th>
                  <th>TARGET TYPE</th>
                  <th>TARGET ID</th>
                  <th>DETAILS</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                    <td>
                      <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>
                        {log.action}
                      </code>
                    </td>
                    <td>{log.entity_type}</td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '11px', color: '#64748b' }}>
                        {log.entity_id ? log.entity_id.slice(0, 8) + '...' : '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px' }}>
                      {log.details ? JSON.stringify(log.details).slice(0, 80) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Verify Modal */}
      {modalMode === 'verify' && selectedOpp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '24px', background: 'white' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '18px' }}>Verify & Publish Opportunity</h3>
            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '16px' }}>
              Confirm that "{selectedOpp.title}" has been verified against official records from {selectedOpp.organization}.
            </p>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
              Verification Notes & Citations:
            </label>
            <textarea
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              placeholder="e.g. Verified via Official Gazette Notification No. 12/2026."
              rows={3}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px', marginBottom: '16px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" className="secondary small" onClick={() => setModalMode(null)}>
                Cancel
              </button>
              <button type="button" className="primary small" onClick={handleVerifySubmit}>
                Confirm Verification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {modalMode === 'reject' && selectedOpp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '24px', background: 'white' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '18px', color: '#991b1b' }}>Reject Opportunity</h3>
            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '16px' }}>
              Please provide the official reason for rejecting "{selectedOpp.title}".
            </p>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
              Rejection Reason:
            </label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Unofficial domain, duplicate entry, or expired criteria."
              rows={3}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px', marginBottom: '16px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" className="secondary small" onClick={() => setModalMode(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="primary small"
                style={{ background: '#991b1b', borderColor: '#991b1b' }}
                onClick={handleRejectSubmit}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {modalMode === 'create' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', zIndex: 1000, padding: '20px', overflowY: 'auto' }}>
          <div className="card" style={{ maxWidth: '600px', width: '100%', padding: '24px', background: 'white', margin: 'auto' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px' }}>Create New Opportunity Record</h3>
            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Opportunity Title *</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. National Merit IT Scholarship 2026"
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Organization *</label>
                  <input
                    required
                    value={newOrg}
                    onChange={(e) => setNewOrg(e.target.value)}
                    placeholder="e.g. Higher Education Commission"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Application Deadline *</label>
                  <input
                    type="date"
                    required
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Type *</label>
                  <select
                    value={newType}
                    onChange={(e) => {
                      setNewType(e.target.value);
                      setNewCategory(e.target.value);
                    }}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                  >
                    <option value="scholarship">Scholarship</option>
                    <option value="internship">Internship</option>
                    <option value="job">Job</option>
                    <option value="training">Training</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Province / Region</label>
                  <select
                    value={newProvince}
                    onChange={(e) => setNewProvince(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                  >
                    <option value="All Pakistan">All Pakistan</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Sindh">Sindh</option>
                    <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                    <option value="Balochistan">Balochistan</option>
                    <option value="Islamabad Capital Territory">Islamabad Capital Territory</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Short Description *</label>
                <textarea
                  required
                  rows={2}
                  value={newShortDesc}
                  onChange={(e) => setNewShortDesc(e.target.value)}
                  placeholder="Overview of scope, eligibility, and support..."
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Official Application URL</label>
                  <input
                    value={newAppUrl}
                    onChange={(e) => setNewAppUrl(e.target.value)}
                    placeholder="https://..."
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Official Source URL</label>
                  <input
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    placeholder="https://..."
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--line)', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
                <button type="button" className="secondary small" onClick={() => setModalMode(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary small">
                  Save Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
