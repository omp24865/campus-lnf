/**
 * pages/Home.js
 * Landing page with hero, live stats, debounced search,
 * category/location filters, paginated item grid.
 */

import { useState, useEffect } from 'react';
import { Link }               from 'react-router-dom';
import api                    from '../services/api';
import { useItems }           from '../hooks/useItems';
import { usePagination }      from '../hooks/usePagination';
import ItemCard               from '../components/ItemCard';
import Pagination             from '../components/Pagination';
import Alert                  from '../components/Alert';
import SkeletonGrid from '../components/SkeletonGrid';
import { useAuth }            from '../context/AuthContext';

const LOCATIONS = [
  'Library','Cafeteria','Main Gate','Hostel','Lab Block',
  'Sports Ground','Admin Block','Parking Lot','Auditorium','Canteen',
];

const PAGE_SIZE = 12;

export default function Home() {
  const { user } = useAuth();

  // Filters
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');

  // Live stats from API
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get('/items/stats')
      .then(({ data }) => setStats(data))
      .catch(() => {}); // non-critical — silently ignore
  }, []);

  const { items, loading, error } = useItems({ search, category, location });
  const { page, totalPages, paginated, goTo, next, prev } = usePagination(items, PAGE_SIZE);

  const clearFilters = () => { setSearch(''); setCategory(''); setLocation(''); };
  const hasFilters = search || category || location;

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title">Campus Lost &amp; Found</h1>
          <p className="hero-subtitle">
            Lost something on campus? Found something that isn't yours?
            Post it here and help your community.
          </p>

          {/* Search bar */}
          <div className="search-bar">
            <span style={{ fontSize:'1.1rem', marginRight:4, color:'var(--text-muted)' }}>🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search by item name, description…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search items"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                style={{ background:'none', border:'none', color:'var(--text-muted)', padding:'0 8px', fontSize:'1.1rem', cursor:'pointer' }}
                aria-label="Clear search"
              >✕</button>
            )}
          </div>

          {/* Live stats pills */}
          {stats && (
            <div style={{ display:'flex', gap:10, justifyContent:'center', marginTop:20, flexWrap:'wrap' }}>
              {[
                { label:`${stats.lost} open lost`,    bg:'rgba(220,38,38,0.18)',  color:'#fca5a5' },
                { label:`${stats.found} open found`,  bg:'rgba(22,163,74,0.18)', color:'#86efac' },
                { label:`${stats.claimed} recovered`, bg:'rgba(147,51,234,0.18)',color:'#c4b5fd' },
              ].map((s) => (
                <span
                  key={s.label}
                  style={{
                    background: s.bg, color: s.color,
                    padding:'4px 14px', borderRadius:999,
                    fontSize:'0.82rem', fontWeight:600,
                    backdropFilter:'blur(4px)',
                  }}
                >
                  {s.label}
                </span>
              ))}
            </div>
          )}

          {!user && (
            <p style={{ marginTop:16, opacity:0.8, fontSize:'0.9rem' }}>
              <Link to="/register" style={{ color:'#fff', fontWeight:600, textDecoration:'underline' }}>
                Sign up
              </Link>{' '}to post a lost or found item.
            </p>
          )}
        </div>
      </section>

      {/* ── Main Content ──────────────────────────────────────── */}
      <div className="page-wrapper">

        {/* Filter bar */}
        <div className="filter-bar">
          <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category filter">
            <option value="">All Categories</option>
            <option value="lost">🔴 Lost</option>
            <option value="found">🟢 Found</option>
          </select>

          <select className="filter-select" value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Location filter">
            <option value="">All Locations</option>
            {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>

          {hasFilters && (
            <button className="btn btn-outline btn-sm" onClick={clearFilters}>✕ Clear</button>
          )}

          {!loading && (
            <span className="filter-count">
              {items.length} item{items.length !== 1 ? 's' : ''}
              {totalPages > 1 && ` · page ${page}/${totalPages}`}
            </span>
          )}

          {user && (
            <Link to="/post" className="btn btn-primary btn-sm" style={{ marginLeft:'auto' }}>
              + Post Item
            </Link>
          )}
        </div>

        {error && <Alert type="error" message={error} />}

        {loading ? (
<SkeletonGrid count={PAGE_SIZE} />
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <p className="empty-state-title">No items found</p>
            <p className="empty-state-sub">
              {hasFilters ? 'Try adjusting your search or filters.' : 'Be the first to post a lost or found item!'}
            </p>
            {user && <Link to="/post" className="btn btn-primary">+ Post an Item</Link>}
          </div>
        ) : (
          <>
            <div className="items-grid">
              {paginated.map((item) => <ItemCard key={item._id} item={item} />)}
            </div>
            <Pagination page={page} totalPages={totalPages} goTo={goTo} next={next} prev={prev} />
          </>
        )}
      </div>
    </>
  );
}
