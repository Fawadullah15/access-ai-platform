import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/common/Icon';

export const OpportunityDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);

  return (
    <AppShell>
      <button
        type="button"
        className="back-link"
        onClick={() => navigate('/search')}
      >
        ← Back to results
      </button>

      <div
        style={{
          padding: '10px 16px',
          background: 'rgba(59, 130, 246, 0.08)',
          border: '1px solid rgba(59, 130, 246, 0.25)',
          borderRadius: '10px',
          color: '#1e40af',
          fontSize: '13px',
          margin: '16px 0 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span style={{ fontSize: '16px' }}>ℹ️</span>
        <span>
          <strong>Design Preview:</strong> This opportunity detail view demonstrates the Figma design system. Live criteria parsing, authentic source citations, and verified deadline synchronization will be connected in Phase 2.
        </span>
      </div>

      <div className="details-head">
        <div className="org-mark mark-0">HEC</div>
        <div>
          <span className="type-badge">Scholarship · Design Preview</span>
          <h1>HEC Need-Based Scholarship 2025</h1>
          <p>Higher Education Commission · All Pakistan</p>
        </div>
        <button
          type="button"
          className="save"
          onClick={() => setSaved(!saved)}
          aria-label="Save opportunity"
          style={{ color: saved ? '#0d8b68' : undefined }}
        >
          <Icon name="bookmark" />
        </button>
      </div>

      <div className="details-layout">
        <article className="details-content card">
          <section>
            <h2>About this opportunity</h2>
            <p>
              The HEC Need-Based Scholarship supports talented students who face
              financial barriers to higher education. Awards cover tuition fees
              and a living stipend at participating public sector universities
              across Pakistan.
            </p>
          </section>

          <section>
            <h2>Eligibility requirements</h2>
            <ul>
              <li>
                <Icon name="check" /> Pakistani or AJK national
              </li>
              <li>
                <Icon name="check" /> Enrolled in an undergraduate degree at a
                participating university
              </li>
              <li>
                <Icon name="check" /> Demonstrated financial need
              </li>
              <li>
                <Icon name="check" /> Satisfactory academic standing
              </li>
            </ul>
          </section>

          <section>
            <h2>Required documents</h2>
            <div className="documents">
              {[
                'CNIC / B-Form',
                'Academic transcripts',
                'Income certificate',
                'Admission letter',
              ].map((doc) => (
                <div key={doc}>
                  <Icon name="file" />
                  <span>{doc}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="source-note">
            <Icon name="check" />
            <div>
              <strong>Verified opportunity record</strong>
              <p>
                Details checked against the official HEC source on 23 May 2025.
              </p>
              <a
                href="https://hec.gov.pk"
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit official source ↗
              </a>
            </div>
          </section>
        </article>

        <aside className="apply-card card">
          <span>APPLICATION DEADLINE</span>
          <strong>13 June 2025</strong>
          <p>
            <Icon name="clock" size={17} /> 18 days remaining
          </p>
          <hr />
          <dl>
            <div>
              <dt>Coverage</dt>
              <dd>Full tuition + stipend</dd>
            </div>
            <div>
              <dt>Study level</dt>
              <dd>Undergraduate</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>All Pakistan</dd>
            </div>
          </dl>

          <a
            href="https://hec.gov.pk"
            target="_blank"
            rel="noopener noreferrer"
            className="primary"
            style={{ textDecoration: 'none' }}
          >
            Apply on official website <Icon name="arrow" />
          </a>

          <button
            type="button"
            className="secondary"
            onClick={() => {
              setSaved(true);
              navigate('/saved');
            }}
          >
            <Icon name="bookmark" /> {saved ? 'Saved in account' : 'Save opportunity'}
          </button>

          <div className="ai-guidance">
            <span>
              <Icon name="spark" />
            </span>
            <div>
              <strong>Your eligibility</strong>
              <p>
                You appear to meet 4 of 5 criteria. Confirm your household
                income with your university.
              </p>
              <button type="button" onClick={() => navigate('/assistant')}>
                Ask AccessAI
              </button>
            </div>
          </div>

          <small>
            AI guidance is personalized advice, not an official eligibility
            decision.
          </small>
        </aside>
      </div>
    </AppShell>
  );
};
