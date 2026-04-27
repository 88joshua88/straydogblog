import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { getType } from '../utils/adventureTypes';

export default function DashboardSaved() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/adventures/saved')
      .then(setTrips)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="profile-loading">Loading saved trips…</div>;

  return (
    <div className="trips-page">
      <div className="trips-page-header">
        <div>
          <h2 className="trips-heading">Saved Trips</h2>
          <p className="trips-sub">{trips.length} adventure{trips.length !== 1 ? 's' : ''} saved</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/adventures')}>
          Find Adventures
        </button>
      </div>

      {trips.length === 0 ? (
        <div className="dash-empty">
          <p>No saved trips yet.{' '}
            <button
              className="terms-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
              onClick={() => navigate('/adventures')}
            >
              Browse adventures to save some.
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
                  {typeInfo && <span className="trip-type-badge">{typeInfo.icon} {typeInfo.label}</span>}
                </div>
                <div className="trip-card-body">
                  <h3 className="trip-card-title">{trip.title}</h3>
                  <div className="trip-card-meta">
                    {trip.author?.name && <span>by {trip.author.name}</span>}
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
