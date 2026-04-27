import { useState, useEffect } from 'react';
import AdventureCard from '../components/AdventureCard';
import { ADVENTURE_TYPES } from '../utils/adventureTypes';

export default function AdventuresPage() {
  const [adventures, setAdventures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('all');

  useEffect(() => {
    setLoading(true);
    const query = activeType !== 'all' ? `?type=${activeType}` : '';
    fetch(`/api/adventures${query}`)
      .then(r => r.json())
      .then(data => setAdventures(Array.isArray(data) ? data : []))
      .catch(() => setAdventures([]))
      .finally(() => setLoading(false));
  }, [activeType]);

  return (
    <div className="find-page">

      {/* ── Filter sidebar ── */}
      <aside className="find-sidebar">
        <h3 className="find-sidebar-title">Filters</h3>

        <div className="filter-section">
          <h4 className="filter-section-label">Adventure Type</h4>

          <label className={`filter-radio ${activeType === 'all' ? 'filter-radio--active' : ''}`}>
            <input type="radio" name="type" value="all" checked={activeType === 'all'} onChange={() => setActiveType('all')} hidden />
            <span className="filter-radio-icon">🌍</span>
            <span>All Types</span>
          </label>

          {ADVENTURE_TYPES.map(t => (
            <label key={t.value} className={`filter-radio ${activeType === t.value ? 'filter-radio--active' : ''}`}>
              <input type="radio" name="type" value={t.value} checked={activeType === t.value} onChange={() => setActiveType(t.value)} hidden />
              <span className="filter-radio-icon">{t.icon}</span>
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="find-main">
        <div className="find-header">
          <div>
            <h1 className="find-heading">Find Adventures</h1>
            <p className="find-sub">
              {loading ? 'Loading…' : `${adventures.length} adventure${adventures.length !== 1 ? 's' : ''}${activeType !== 'all' ? ` · ${ADVENTURE_TYPES.find(t => t.value === activeType)?.label}` : ''}`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="find-loading">Loading adventures…</div>
        ) : adventures.length === 0 ? (
          <div className="find-empty">
            <p>No adventures found{activeType !== 'all' ? ' for this type' : ''}.</p>
            {activeType !== 'all' && (
              <button className="btn btn-outline btn-sm" style={{ marginTop: 16 }} onClick={() => setActiveType('all')}>
                Clear filter
              </button>
            )}
          </div>
        ) : (
          <div className="find-grid">
            {adventures.map(adv => <AdventureCard key={adv._id} adventure={adv} />)}
          </div>
        )}
      </div>

    </div>
  );
}
