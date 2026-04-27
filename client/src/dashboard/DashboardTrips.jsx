import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { getType } from '../utils/adventureTypes';

export default function DashboardTrips() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/adventures/mine')
      .then(setTrips)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="profile-loading">Loading your trips…</div>;

  return (
    <div className="trips-page">
      <div className="trips-page-header">
        <div>
          <h2 className="trips-heading">My Trips</h2>
          <p className="trips-sub">{trips.length} adventure{trips.length !== 1 ? 's' : ''} documented</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/adventures/create')}>
          + New Adventure
        </button>
      </div>

      {trips.length === 0 ? (
        <div className="dash-empty">
          <p>No adventures yet.{' '}
            <button className="terms-link" style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }} onClick={() => navigate('/adventures/create')}>
              Create your first one.
            </button>
          </p>
        </div>
      ) : (
        <div className="trips-grid">
          {trips.map(trip => {
            const typeInfo = getType(trip.type);
            return (
              <article key={trip._id} className="trip-card" onClick={() => navigate(`/adventures/${trip._id}`)}>
                <div className="trip-card-img">
                  {trip.featuredImage
                    ? <img src={trip.featuredImage} alt={trip.title} />
                    : <div className="trip-card-placeholder">{typeInfo?.icon || '◈'}</div>
                  }
                  <span className={`trip-badge ${trip.status === 'completed' ? 'badge-ok' : 'badge-active'}`}>
                    {trip.status === 'completed' ? 'Completed' : 'Active'}
                  </span>
                  {typeInfo && (
                    <span className="trip-type-badge">{typeInfo.icon} {typeInfo.label}</span>
                  )}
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
          })}
        </div>
      )}
    </div>
  );
}
