import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { getType } from '../utils/adventureTypes';

function TripCard({ trip, onClick }) {
  const typeInfo = getType(trip.type);
  return (
    <article className="trip-card" onClick={onClick} style={{ cursor: 'pointer' }}>
      <div className="trip-card-img">
        {trip.featuredImage
          ? <img src={trip.featuredImage} alt={trip.title} />
          : <div className="trip-card-placeholder">{typeInfo?.icon || '◈'}</div>
        }
        <span className={`trip-badge ${trip.status === 'completed' ? 'badge-ok' : 'badge-active'}`}>
          {trip.status === 'completed' ? 'Completed' : 'Active'}
        </span>
        {typeInfo && <span className="trip-type-badge">{typeInfo.icon} {typeInfo.label}</span>}
      </div>
      <div className="trip-card-body">
        <h3 className="trip-card-title">{trip.title}</h3>
        <div className="trip-card-meta">
          <span>{trip.checkpoints?.length || 0} checkpoint{(trip.checkpoints?.length || 0) !== 1 ? 's' : ''}</span>
          <span>{new Date(trip.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      </div>
    </article>
  );
}

export default function DashboardHome() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ adventures: 0, saved: 0, countries: 0 });
  const [recentTrips, setRecentTrips] = useState([]);
  const [savedTrips, setSavedTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/users/stats').catch(() => ({ adventures: 0, saved: 0, countries: 0 })),
      apiFetch('/api/adventures/mine').catch(() => []),
      apiFetch('/api/adventures/saved').catch(() => []),
    ]).then(([s, mine, saved]) => {
      setStats(s);
      setRecentTrips(mine.slice(0, 3));
      setSavedTrips(saved.slice(0, 3));
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="dash-home">
      <div className="dash-welcome">
        <div className="dash-welcome-text">
          <span className="section-tag">Welcome back</span>
          <h1 className="dash-welcome-heading">Ready for the next one?</h1>
          <p className="dash-welcome-sub">
            Your adventure journal is waiting. Document a trip, explore what others have found, or pick up where you left off.
          </p>
          <Link to="/adventures/create" className="btn btn-primary">
            + Create Adventure
          </Link>
        </div>
        <div className="dash-welcome-art">
          <div className="dash-art-circle" />
        </div>
      </div>

      <div className="dash-stats">
        {[
          { label: 'Adventures',  value: loading ? '—' : stats.adventures },
          { label: 'Saved Trips', value: loading ? '—' : stats.saved },
          { label: 'Countries',   value: loading ? '—' : stats.countries },
        ].map(({ label, value }) => (
          <div key={label} className="dash-stat-card">
            <span className="dash-stat-value">{value}</span>
            <span className="dash-stat-label">{label}</span>
          </div>
        ))}
      </div>

      {/* My Recent Trips */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h3 className="dash-section-title">My Recent Trips</h3>
          <Link to="/dashboard/trips" className="dash-section-link">View all →</Link>
        </div>
        {loading ? (
          <p className="dash-section-loading">Loading…</p>
        ) : recentTrips.length === 0 ? (
          <div className="dash-empty">
            <p>No trips yet. <Link to="/adventures/create" className="terms-link">Create your first adventure.</Link></p>
          </div>
        ) : (
          <div className="trips-grid">
            {recentTrips.map(trip => (
              <TripCard key={trip._id} trip={trip} onClick={() => navigate(`/adventures/${trip._id}`)} />
            ))}
          </div>
        )}
      </div>

      {/* Saved Adventures */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h3 className="dash-section-title">Saved Adventures</h3>
          <Link to="/dashboard/saved" className="dash-section-link">View all →</Link>
        </div>
        {loading ? (
          <p className="dash-section-loading">Loading…</p>
        ) : savedTrips.length === 0 ? (
          <div className="dash-empty">
            <p>Nothing saved yet. <Link to="/adventures" className="terms-link">Browse adventures.</Link></p>
          </div>
        ) : (
          <div className="trips-grid">
            {savedTrips.map(trip => (
              <TripCard key={trip._id} trip={trip} onClick={() => navigate(`/adventures/${trip._id}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
