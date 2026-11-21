import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { SearchBox } from '../components/opportunities/SearchBox';
import { OpportunityCard, type OpportunityItem } from '../components/opportunities/OpportunityCard';
import { opportunitiesApi, bookmarksApi, type OpportunitySummary } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/common/Icon';

function formatDaysRemaining(deadlineStr: string): string {
  try {
    const deadline = new Date(deadlineStr);
    const now = new Date();
    // Normalize to date boundaries
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'Deadline passed';
    if (diffDays === 0) return 'Closes today';
    if (diffDays === 1) return '1 day left';
    return `${diffDays} days left`;
  } catch {
    return deadlineStr;
  }
}

export const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';
  const provinceParam = searchParams.get('province') || '';
  const typeParam = searchParams.get('type') || '';
  const eduParam = searchParams.get('education') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  const [opportunities, setOpportunities] = useState<OpportunitySummary[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Load user saved opportunities if logged in
  useEffect(() => {
    if (user) {
      bookmarksApi
        .listSaved()
        .then((items) => {
          setSavedIds(new Set(items.map((i) => i.opportunity_id)));
        })
        .catch(() => {
          // Gracefully ignore if not logged in
        });
    }
  }, [user]);

  const loadResults = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await opportunitiesApi.search({
        q: queryParam || undefined,
        category: categoryParam || undefined,
        opportunity_type: typeParam || undefined,
        province: provinceParam || undefined,
        education_level: eduParam || undefined,
        sort_by: sortBy,
        page: pageParam,
        page_size: 9,
      });
      setOpportunities(res.items);
      setTotalItems(res.total_items);
      setTotalPages(res.total_pages);
    } catch (err: any) {
      setError(err?.message || 'Failed to search opportunities');
    } finally {
      setLoading(false);
    }
  }, [queryParam, categoryParam, typeParam, provinceParam, eduParam, sortBy, pageParam]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const updateParam = (key: string, val: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (val) {
      next.set(key, val);
    } else {
      next.delete(key);
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleSaveToggle = async (item: OpportunityItem) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!item.id) return;

    try {
      if (savedIds.has(item.id)) {
        await bookmarksApi.remove(item.id);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id!);
          return next;
        });
        setStatusMessage(`Removed "${item.title}" from saved opportunities.`);
      } else {
        await bookmarksApi.save({ opportunity_id: item.id });
        setSavedIds((prev) => new Set(prev).add(item.id!));
        setStatusMessage(`Saved "${item.title}" to your opportunities.`);
      }
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err: any) {
      setStatusMessage(err?.message || 'Failed to update saved opportunity.');
      setTimeout(() => setStatusMessage(null), 3500);
    }
  };

  const typeOptions = [
    { label: 'Scholarships', value: 'scholarship' },
    { label: 'Internships', value: 'internship' },
    { label: 'Jobs', value: 'job' },
    { label: 'Training Programmes', value: 'training' },
  ];

  const provinceOptions = [
    'Punjab',
    'Sindh',
    'Khyber Pakhtunkhwa',
    'Balochistan',
    'Islamabad Capital Territory',
    'All Pakistan',
  ];

  const educationOptions = [
    'Matric / Secondary',
    'Intermediate / HSSC',
    'Undergraduate / Bachelors',
    'Masters / Graduate',
    'Doctorate / PhD',
  ];

  return (
    <AppShell>
      <div className="page-head">
        <div>
          <span>OPPORTUNITY DISCOVERY</span>
          <h1>Find what fits you.</h1>
          <p>Verified, official opportunities from authentic institutions across Pakistan.</p>
        </div>
      </div>

      {statusMessage && (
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
          <span>{statusMessage}</span>
        </div>
      )}

      <SearchBox
        compact
        initialQuery={queryParam}
        onSearch={(q) => updateParam('q', q || null)}
      />

      <div className="results-layout">
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>Filters</strong>
            <button
              type="button"
              onClick={handleClearAll}
              style={{ background: 'none', border: 'none', color: '#0d8b68', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
            >
              Clear all
            </button>
          </div>

          <fieldset>
            <legend>Opportunity type</legend>
            {typeOptions.map((opt) => (
              <label key={opt.value}>
                <input
                  type="radio"
                  name="opportunity_type"
                  checked={typeParam === opt.value}
                  onChange={() => updateParam('type', typeParam === opt.value ? null : opt.value)}
                />{' '}
                <span>{opt.label}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Province / Region</legend>
            {provinceOptions.map((prov) => (
              <label key={prov}>
                <input
                  type="radio"
                  name="province"
                  checked={provinceParam === prov}
                  onChange={() => updateParam('province', provinceParam === prov ? null : prov)}
                />{' '}
                <span>{prov}</span>
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Education level</legend>
            {educationOptions.map((edu) => (
              <label key={edu}>
                <input
                  type="radio"
                  name="education"
                  checked={eduParam === edu}
                  onChange={() => updateParam('education', eduParam === edu ? null : edu)}
                />{' '}
                <span>{edu}</span>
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
              <strong>{totalItems} opportunities</strong>
              <span>available in verified database</span>
            </div>
            <select
              aria-label="Sort order"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="deadline">Deadline soonest</option>
              <option value="relevance">Best match</option>
            </select>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
              <div className="animate-spin" style={{ width: '32px', height: '32px', border: '3px solid #cbd5e1', borderTopColor: '#0d8b68', borderRadius: '50%', margin: '0 auto 16px' }} />
              <p>Searching verified opportunities...</p>
            </div>
          ) : error ? (
            <div style={{ padding: '30px', textAlign: 'center', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b' }}>
              <p>{error}</p>
              <button
                type="button"
                className="primary small"
                style={{ marginTop: '12px' }}
                onClick={() => loadResults()}
              >
                Retry Search
              </button>
            </div>
          ) : opportunities.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', background: 'white', border: '1px solid var(--line)', borderRadius: '12px' }}>
              <Icon name="search" size={32} />
              <h3 style={{ margin: '16px 0 8px', fontSize: '18px' }}>No opportunities found</h3>
              <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '400px', margin: '0 auto 20px' }}>
                We couldn't find any verified opportunities matching your current filters. Try loosening your criteria or resetting filters.
              </p>
              <button
                type="button"
                className="primary small"
                onClick={handleClearAll}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            opportunities.map((opp, i) => {
              const item: OpportunityItem = {
                id: opp.id,
                type: opp.opportunity_type.charAt(0).toUpperCase() + opp.opportunity_type.slice(1),
                title: opp.title,
                org: opp.organization,
                place: opp.province || 'All Pakistan',
                deadline: formatDaysRemaining(opp.application_deadline),
                match: opp.verification_status === 'verified' ? 'Verified Source' : 'Under Review',
              };
              return (
                <OpportunityCard
                  key={opp.id}
                  item={item}
                  index={i}
                  onClick={() => navigate(`/opportunities/${opp.id}`)}
                  onSave={() => handleSaveToggle(item)}
                />
              );
            })
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="pagination-btn"
                disabled={pageParam <= 1}
                onClick={() => updateParam('page', (pageParam - 1).toString())}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`pagination-btn ${p === pageParam ? 'active' : ''}`}
                  onClick={() => updateParam('page', p.toString())}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                className="pagination-btn"
                disabled={pageParam >= totalPages}
                onClick={() => updateParam('page', (pageParam + 1).toString())}
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
};
