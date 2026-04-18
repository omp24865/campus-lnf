/**
 * components/SkeletonGrid.js
 * Renders n placeholder card skeletons while real items are loading.
 * Uses CSS shimmer animation defined in index.css.
 */

export default function SkeletonGrid({ count = 8 }) {
  return (
    <div className="items-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton skeleton-img" />
          <div className="skeleton-body">
            {/* Badge placeholder */}
            <div className="skeleton skeleton-line shorter" style={{ height: 20, borderRadius: 999 }} />
            {/* Title */}
            <div className="skeleton skeleton-line" />
            {/* Meta lines */}
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line shorter" />
          </div>
        </div>
      ))}
    </div>
  );
}
