/**
 * components/MatchedItems.js
 * Displays auto-matched opposite-category items in the ItemDetail sidebar.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Spinner from './Spinner';

export default function MatchedItems({ title, category, location }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!title) return;

    // Use first meaningful keyword from the title (skip stop-words)
    const stopWords = new Set(['a', 'an', 'the', 'my', 'i', 'found', 'lost', 'is', 'was']);
    const keyword =
      title
        .split(' ')
        .map((w) => w.replace(/[^a-zA-Z0-9]/g, ''))
        .filter((w) => w.length > 2 && !stopWords.has(w.toLowerCase()))[0] || title.split(' ')[0];

    const fetchMatches = async () => {
      try {
        const params = new URLSearchParams({ category });
        if (location) params.append('location', location);

        const { data } = await api.get(`/items/match/${encodeURIComponent(keyword)}?${params}`);
        setMatches(data.matches || []);
      } catch {
        setMatches([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [title, category, location]);

  const oppositeCategory = category === 'lost' ? 'found' : 'lost';

  return (
    <div className="sidebar-card">
      <p className="sidebar-title">
        🔍 Possible Matches — {oppositeCategory} items
      </p>

      {loading ? (
        <Spinner />
      ) : matches.length === 0 ? (
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
          No matches found yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {matches.map((m) => (
            <div
              key={m._id}
              className="match-item"
              onClick={() => navigate(`/items/${m._id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/items/${m._id}`)}
            >
              {/* Thumbnail */}
              <div className="match-thumb">
                {m.image ? (
                  <img src={m.image} alt={m.title} />
                ) : (
                  <span>📦</span>
                )}
              </div>

              {/* Info */}
              <div className="match-info">
                <p className="match-title">{m.title}</p>
                <p className="match-location">📍 {m.location}</p>
                <span className={`badge badge-${m.category}`} style={{ marginTop: 4, fontSize: '0.7rem' }}>
                  {m.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 12 }}>
        These {oppositeCategory} items may relate to yours.
      </p>
    </div>
  );
}
