/**
 * components/ItemCard.js
 * Reusable card for displaying a lost/found item in grid views.
 * Uses LazyImage for fade-in loading and emoji fallbacks.
 */

import { Link } from 'react-router-dom';
import LazyImage from './LazyImage';

const getItemEmoji = (title = '') => {
  const t = title.toLowerCase();
  if (t.includes('phone') || t.includes('mobile')) return '📱';
  if (t.includes('wallet') || t.includes('purse'))  return '👛';
  if (t.includes('key') || t.includes('keychain'))  return '🔑';
  if (t.includes('bag') || t.includes('backpack'))  return '🎒';
  if (t.includes('laptop') || t.includes('computer')) return '💻';
  if (t.includes('book') || t.includes('notebook')) return '📚';
  if (t.includes('card') || t.includes('id'))       return '💳';
  if (t.includes('glasses') || t.includes('spectacle')) return '👓';
  if (t.includes('watch'))                          return '⌚';
  if (t.includes('earphone') || t.includes('headphone') || t.includes('airpod')) return '🎧';
  if (t.includes('bottle') || t.includes('flask'))  return '🍶';
  if (t.includes('umbrella'))                       return '☂️';
  return '📦';
};

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

export default function ItemCard({ item }) {
  const { _id, title, category, location, date, image, status } = item;

  return (
    <Link to={`/items/${_id}`} style={{ display: 'block' }}>
      <article className="card">
        {/* Image with lazy loading and emoji fallback */}
        <LazyImage
          src={image}
          alt={title}
          className="card-image"
          fallbackEmoji={getItemEmoji(title)}
          fallbackStyle={{ height: 180 }}
          style={{ height: 180, objectFit: 'cover', width: '100%' }}
        />

        <div className="card-body">
          {/* Badges */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
            <span className={`badge badge-${category}`}>
              {category === 'lost' ? '🔴' : '🟢'} {category}
            </span>
            {status === 'claimed' && (
              <span className="badge badge-claimed">✓ Claimed</span>
            )}
          </div>

          <h3 className="card-title">{title}</h3>

          <p className="card-meta" style={{ marginTop: 4 }}>
            <span>📍</span> {location}
          </p>
          <p className="card-meta" style={{ marginTop: 2 }}>
            <span>📅</span> {formatDate(date)}
          </p>
          {item.userId && (
            <p className="card-meta" style={{ marginTop: 4 }}>
              <span>👤</span> {item.userId.name}
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}
