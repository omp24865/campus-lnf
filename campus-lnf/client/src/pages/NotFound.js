/**
 * pages/NotFound.js — 404 page for unmatched routes.
 */

import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '40px 24px',
      }}
    >
      {/* Large 404 */}
      <p
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(5rem, 15vw, 9rem)',
          fontWeight: 700,
          color: 'var(--border)',
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        404
      </p>

      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.8rem',
          marginBottom: 10,
          marginTop: 8,
        }}
      >
        Page not found
      </h1>

      <p style={{ color: 'var(--text-secondary)', maxWidth: 380, marginBottom: 32, fontSize: '0.95rem' }}>
        The page you're looking for doesn't exist, or the item may have been removed. Head back to browse all lost &amp; found items.
      </p>

      <div style={{ display: 'flex', gap: 12 }}>
        <Link to="/" className="btn btn-primary btn-lg">
          ← Browse Items
        </Link>
        <button
          className="btn btn-outline btn-lg"
          onClick={() => window.history.back()}
        >
          Go Back
        </button>
      </div>

      {/* Decorative */}
      <p style={{ fontSize: '4rem', marginTop: 48, opacity: 0.25 }}>🔍</p>
    </div>
  );
}
