import { useNavigate } from 'react-router-dom';
import { getType } from '../utils/adventureTypes';

export default function AdventureCard({ adventure }) {
  const navigate = useNavigate();
  const typeInfo = getType(adventure.type);

  return (
    <article className="adv-card" onClick={() => navigate(`/adventures/${adventure._id}`)}>
      <div className="adv-card-img">
        {adventure.featuredImage
          ? <img src={adventure.featuredImage} alt={adventure.title} />
          : <div className="adv-card-img-placeholder">{typeInfo?.icon || '◈'}</div>
        }
        {typeInfo && (
          <span className="adv-card-type-badge">
            {typeInfo.icon} {typeInfo.label}
          </span>
        )}
      </div>
      <div className="adv-card-body">
        <h3 className="adv-card-title">{adventure.title}</h3>
        <div className="adv-card-meta">
          {adventure.author?.name && (
            <span className="adv-card-author">by {adventure.author.name}</span>
          )}
          <span className="adv-card-dots">{adventure.checkpoints?.length || 0} checkpoints</span>
          <span className="adv-card-date">
            {new Date(adventure.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>
      </div>
    </article>
  );
}
