import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/common/Icon';
import {
  opportunitiesApi,
  bookmarksApi,
  applicationsApi,
  type OpportunityDetail,
  type EligibilityReport,
} from '../api/client';
import { useAuth } from '../context/AuthContext';

function formatDaysRemaining(deadlineStr: string): string {
  try {
    const deadline = new Date(deadlineStr);
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'Deadline passed';
    if (diffDays === 0) return 'Closes today';
    if (diffDays === 1) return '1 day remaining';
    return `${diffDays} days remaining`;
  } catch {
    return deadlineStr;
  }
}

function formatRuleName(type: string): string {
  const names: Record<string, string> = {
    min_education: 'Minimum Education Level',
    allowed_provinces: 'Eligible Provinces / Regions',
    allowed_countries: 'Eligible Nationality / Countries',
    min_cgpa: 'Minimum CGPA / Academic Standing',
    age_range: 'Age Eligibility Range',
    max_income: 'Maximum Household Monthly Income',
    required_skills: 'Required Technical Skills',
    domicile: 'Required Domicile Region',
    field_of_study: 'Eligible Field of Study',
    deadline: 'Application Submission Deadline',
  };
  return names[type] || type.replace(/_/g, ' ').toUpperCase();
}

export const OpportunityDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id: paramId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const opportunityId = paramId || searchParams.get('id') || '';

  const { user } = useAuth();
  const [opportunity, setOpportunity] = useState<OpportunityDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [saved, setSaved] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const [trackedStatus, setTrackedStatus] = useState<string | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  // Deterministic Eligibility state
  const [eligibilityReport, setEligibilityReport] = useState<EligibilityReport | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);

  const loadOpportunity = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let targetId = opportunityId;
      if (!targetId) {
        // Fallback: pick first opportunity from catalog
        const res = await opportunitiesApi.search({ page_size: 1 });
        if (res.items.length > 0) {
          targetId = res.items[0].id;
        } else {
          setError('No opportunities available.');
          setLoading(false);
          return;
        }
      }

      const detail = await opportunitiesApi.getById(targetId);
      setOpportunity(detail);

      // Check if user has saved or tracked this opportunity
      if (user) {
        try {
          const savedList = await bookmarksApi.listSaved();
          setSaved(savedList.some((s) => s.opportunity_id === detail.id));

          const appList = await applicationsApi.list();
          const match = appList.find((a) => a.opportunity_id === detail.id);
          if (match) {
            setTrackedStatus(match.status);
          }
        } catch {
          // Gracefully continue
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load opportunity details.');
    } finally {
      setLoading(false);
    }
  }, [opportunityId, user]);

  useEffect(() => {
    loadOpportunity();
  }, [loadOpportunity]);

  const handleSaveToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!opportunity) return;

    try {
      if (saved) {
        await bookmarksApi.remove(opportunity.id);
        setSaved(false);
        setSavedMessage('Removed from saved opportunities.');
      } else {
        await bookmarksApi.save({ opportunity_id: opportunity.id });
        setSaved(true);
        setSavedMessage('Saved to your account.');
      }
      setTimeout(() => setSavedMessage(null), 3000);
    } catch (err: any) {
      setSavedMessage(err?.message || 'Failed to update bookmark.');
      setTimeout(() => setSavedMessage(null), 3000);
    }
  };

  const handleTrackApplication = async (newStatus: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!opportunity) return;

    setTrackingLoading(true);
    try {
      await applicationsApi.track({
        opportunity_id: opportunity.id,
        status: newStatus,
        notes: `Started tracking via details page on ${new Date().toLocaleDateString()}`,
      });
      setTrackedStatus(newStatus);
      setSavedMessage(`Application tracking updated to "${newStatus}".`);
      setTimeout(() => setSavedMessage(null), 3000);
    } catch (err: any) {
      setSavedMessage(err?.message || 'Failed to update application tracker.');
      setTimeout(() => setSavedMessage(null), 3000);
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleEvaluateEligibility = async () => {
    if (!opportunity) return;

    setEvaluating(true);
    setEligibilityError(null);
    try {
      const report = await opportunitiesApi.evaluateEligibility(opportunity.id);
      setEligibilityReport(report);
    } catch (err: any) {
      setEligibilityError(err?.message || 'Failed to evaluate eligibility.');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div style={{ textAlign: 'center', padding: '100px 0', color: '#64748b' }}>
          <div className="animate-spin" style={{ width: '40px', height: '40px', border: '3px solid #cbd5e1', borderTopColor: '#0d8b68', borderRadius: '50%', margin: '0 auto 16px' }} />
          <p>Loading opportunity details...</p>
        </div>
      </AppShell>
    );
  }

  if (error || !opportunity) {
    return (
      <AppShell>
        <button type="button" className="back-link" onClick={() => navigate('/search')}>
          ← Back to results
        </button>
        <div style={{ padding: '40px 20px', textAlign: 'center', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#991b1b', marginTop: '20px' }}>
          <h3>Unable to load opportunity</h3>
          <p style={{ marginTop: '8px' }}>{error || 'The requested opportunity could not be found.'}</p>
          <button type="button" className="primary small" style={{ marginTop: '16px' }} onClick={() => navigate('/search')}>
            Browse Available Opportunities
          </button>
        </div>
      </AppShell>
    );
  }

  const orgInitials = opportunity.organization
    .split(' ')
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 3)
    .join('');

  return (
    <AppShell>
      <button type="button" className="back-link" onClick={() => navigate('/search')}>
        ← Back to results
      </button>

      {savedMessage && (
        <div
          style={{
            padding: '10px 16px',
            background: 'rgba(13, 139, 104, 0.1)',
            border: '1px solid rgba(13, 139, 104, 0.3)',
            borderRadius: '8px',
            color: '#0d472d',
            fontSize: '13px',
            margin: '12px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Icon name="check" size={16} />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="details-head">
        <div className="org-mark mark-0">{orgInitials}</div>
        <div>
          <span className="type-badge">
            {opportunity.opportunity_type.toUpperCase()} · {opportunity.category.toUpperCase()}
          </span>
          <h1>{opportunity.title}</h1>
          <p>
            {opportunity.organization} · {opportunity.province || 'All Pakistan'}
          </p>
        </div>
        <button
          type="button"
          className="save"
          onClick={handleSaveToggle}
          aria-label={saved ? 'Remove saved opportunity' : 'Save opportunity'}
          style={{ color: saved ? '#0d8b68' : undefined }}
          title={saved ? 'Saved in account' : 'Save for later'}
        >
          <Icon name="bookmark" />
        </button>
      </div>

      <div className="details-layout">
        <article className="details-content card">
          <section>
            <h2>About this opportunity</h2>
            <p style={{ whiteSpace: 'pre-line' }}>{opportunity.full_description || opportunity.short_description}</p>
          </section>

          {opportunity.rules && opportunity.rules.length > 0 && (
            <section>
              <h2>Official Eligibility Criteria</h2>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {opportunity.rules.map((rule, idx) => (
                  <li key={idx} style={{ alignItems: 'flex-start' }}>
                    <div style={{ marginTop: '2px', color: '#0d8b68' }}>
                      <Icon name="check" size={16} />
                    </div>
                    <div>
                      <strong>{formatRuleName(rule.rule_type)}</strong>
                      {rule.verbatim_quote && (
                        <span className="rule-quote">
                          Official clause: "{rule.verbatim_quote}"
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {opportunity.required_documents && opportunity.required_documents.length > 0 && (
            <section>
              <h2>Required documents</h2>
              <div className="documents">
                {opportunity.required_documents.map((doc) => (
                  <div key={doc}>
                    <Icon name="file" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {opportunity.required_skills && opportunity.required_skills.length > 0 && (
            <section>
              <h2>Required skills & disciplines</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                {opportunity.required_skills.map((skill) => (
                  <span
                    key={skill}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      fontSize: '12px',
                      color: '#334155',
                      fontWeight: 500,
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Deterministic Verification Source Citation */}
          <section className="source-note">
            <Icon name="check" />
            <div>
              <strong>Verified Opportunity Record</strong>
              <p>
                Source: <strong>{opportunity.source?.organization_name || opportunity.organization}</strong>
                {opportunity.last_verified_at && ` · Verified on ${new Date(opportunity.last_verified_at).toLocaleDateString()}`}
                {opportunity.rules_version && ` · Rules engine v${opportunity.rules_version}.0`}
              </p>
              {opportunity.official_source_url && (
                <a
                  href={opportunity.official_source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit official verified source ↗
                </a>
              )}
            </div>
          </section>
        </article>

        <aside className="apply-card card">
          <span>APPLICATION DEADLINE</span>
          <strong>{opportunity.application_deadline}</strong>
          <p>
            <Icon name="clock" size={17} /> {formatDaysRemaining(opportunity.application_deadline)}
          </p>
          <hr />
          <dl>
            <div>
              <dt>Funding / Coverage</dt>
              <dd>{opportunity.funding_amount || 'Full Coverage / Stipend'}</dd>
            </div>
            <div>
              <dt>Target Education</dt>
              <dd>{opportunity.education_levels.join(', ') || 'Various'}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{opportunity.province || 'All Pakistan'}</dd>
            </div>
          </dl>

          {opportunity.official_application_url && (
            <a
              href={opportunity.official_application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="primary"
              style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              Apply on official website <Icon name="arrow" />
            </a>
          )}

          <button
            type="button"
            className="secondary"
            onClick={handleSaveToggle}
          >
            <Icon name="bookmark" /> {saved ? 'Saved in account' : 'Save opportunity'}
          </button>

          {/* Application Tracking Module */}
          <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--line)' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#74827d', textTransform: 'uppercase' }}>
              Application Tracker
            </span>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <select
                value={trackedStatus || 'not_tracked'}
                disabled={trackingLoading}
                onChange={(e) => {
                  if (e.target.value !== 'not_tracked') {
                    handleTrackApplication(e.target.value);
                  }
                }}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--line)',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: trackedStatus ? '#0d8b68' : 'var(--ink)',
                  background: trackedStatus ? '#f0fdf4' : 'white',
                }}
              >
                <option value="not_tracked">Not yet tracked</option>
                <option value="preparing">Tracking: Preparing Documents</option>
                <option value="submitted">Tracking: Submitted</option>
                <option value="under_review">Tracking: Under Review</option>
                <option value="shortlisted">Tracking: Shortlisted</option>
                <option value="accepted">Tracking: Accepted</option>
                <option value="rejected">Tracking: Rejected</option>
              </select>
            </div>
          </div>

          {/* Module E: Deterministic Eligibility Engine Section */}
          <div className={`eligibility-card status-${eligibilityReport ? eligibilityReport.status : 'neutral'}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="spark" size={16} />
                <strong style={{ fontSize: '13px' }}>Eligibility Check</strong>
              </div>
              {eligibilityReport && (
                <span className={`eligibility-badge ${eligibilityReport.status}`}>
                  {eligibilityReport.status.replace('_', ' ')}
                </span>
              )}
            </div>

            {!eligibilityReport ? (
              <div style={{ marginTop: '10px' }}>
                <p style={{ fontSize: '12px', color: '#5f5770', lineHeight: 1.45 }}>
                  Check whether your profile satisfies all mandatory requirements for this opportunity using our deterministic eligibility engine.
                </p>
                <button
                  type="button"
                  className="primary small"
                  style={{ width: '100%', marginTop: '10px' }}
                  onClick={handleEvaluateEligibility}
                  disabled={evaluating}
                >
                  {evaluating ? 'Evaluating criteria...' : 'Check My Eligibility'}
                </button>
              </div>
            ) : (
              <div style={{ marginTop: '10px' }}>
                <p style={{ fontSize: '12px', color: '#334155', fontWeight: 500, lineHeight: 1.45 }}>
                  {eligibilityReport.summary}
                </p>

                <div style={{ display: 'flex', gap: '10px', fontSize: '11px', margin: '8px 0', color: '#64748b' }}>
                  <span>Passed: <strong>{eligibilityReport.requirements_passed}</strong></span>
                  {eligibilityReport.requirements_missing > 0 && (
                    <span style={{ color: '#b45309' }}>Missing Info: <strong>{eligibilityReport.requirements_missing}</strong></span>
                  )}
                  {eligibilityReport.requirements_failed > 0 && (
                    <span style={{ color: '#b91c1c' }}>Failed: <strong>{eligibilityReport.requirements_failed}</strong></span>
                  )}
                </div>

                <ul className="rule-checklist">
                  {eligibilityReport.rule_results.map((rule, idx) => (
                    <li key={idx} className="rule-item">
                      <span
                        className={`rule-item-icon ${
                          rule.passed ? 'pass' : rule.is_missing_data ? 'missing' : 'fail'
                        }`}
                      >
                        {rule.passed ? '✓' : rule.is_missing_data ? '?' : '✕'}
                      </span>
                      <div style={{ flex: 1 }}>
                        <strong>{formatRuleName(rule.rule_type)}</strong>
                        <p style={{ margin: '2px 0 0', color: '#475569', fontSize: '11px' }}>{rule.reason}</p>
                        {rule.verbatim_quote && (
                          <span className="quote-citation">
                            Clause: "{rule.verbatim_quote}"
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                {eligibilityReport.missing_information.length > 0 && (
                  <div style={{ marginTop: '12px', padding: '8px 10px', background: '#fffbeb', borderRadius: '6px', border: '1px solid #fef3c7' }}>
                    <p style={{ fontSize: '11px', color: '#92400e', margin: 0 }}>
                      Missing fields: {eligibilityReport.missing_information.join(', ')}.
                    </p>
                    <Link
                      to="/profile"
                      style={{ fontSize: '11px', color: '#b45309', fontWeight: 700, textDecoration: 'underline', marginTop: '4px', display: 'inline-block' }}
                    >
                      Update Profile →
                    </Link>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleEvaluateEligibility}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    fontSize: '11px',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    marginTop: '10px',
                    padding: 0,
                  }}
                >
                  Re-evaluate criteria
                </button>
              </div>
            )}

            {eligibilityError && (
              <p style={{ color: '#b91c1c', fontSize: '11px', marginTop: '8px' }}>{eligibilityError}</p>
            )}
          </div>

          <small style={{ marginTop: '12px', display: 'block', color: '#89958f', fontSize: '10px', lineHeight: 1.4 }}>
            AccessAI eligibility checks are calculated deterministically against official source criteria. Final award decisions are made solely by the offering institution.
          </small>
        </aside>
      </div>
    </AppShell>
  );
};
