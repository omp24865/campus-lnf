/**
 * components/Pagination.js
 * Renders numbered page controls with prev/next buttons.
 * Only renders when totalPages > 1.
 */

export default function Pagination({ page, totalPages, goTo, next, prev }) {
  if (totalPages <= 1) return null;

  // Build visible page numbers — show up to 5, centred on current page
  const pages = [];
  let start = Math.max(1, page - 2);
  let end   = Math.min(totalPages, start + 4);
  if (end - start < 4) start = Math.max(1, end - 4);

  for (let i = start; i <= end; i++) pages.push(i);

  const btnBase = {
    border: '1.5px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--surface)',
    color: 'var(--text-primary)',
    padding: '6px 12px',
    fontSize: '0.88rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontFamily: 'inherit',
    lineHeight: 1,
  };

  const activeBtnStyle = {
    ...btnBase,
    background: 'var(--accent)',
    borderColor: 'var(--accent)',
    color: '#fff',
    fontWeight: 600,
  };

  const disabledStyle = { ...btnBase, opacity: 0.4, cursor: 'not-allowed' };

  return (
    <nav
      aria-label="Pagination"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginTop: 40,
        flexWrap: 'wrap',
      }}
    >
      {/* Prev */}
      <button
        onClick={prev}
        disabled={page === 1}
        style={page === 1 ? disabledStyle : btnBase}
        aria-label="Previous page"
      >
        ← Prev
      </button>

      {/* First page + ellipsis */}
      {start > 1 && (
        <>
          <button onClick={() => goTo(1)} style={btnBase}>1</button>
          {start > 2 && <span style={{ color: 'var(--text-muted)', padding: '0 2px' }}>…</span>}
        </>
      )}

      {/* Page numbers */}
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => goTo(p)}
          style={p === page ? activeBtnStyle : btnBase}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}

      {/* Last page + ellipsis */}
      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span style={{ color: 'var(--text-muted)', padding: '0 2px' }}>…</span>}
          <button onClick={() => goTo(totalPages)} style={btnBase}>{totalPages}</button>
        </>
      )}

      {/* Next */}
      <button
        onClick={next}
        disabled={page === totalPages}
        style={page === totalPages ? disabledStyle : btnBase}
        aria-label="Next page"
      >
        Next →
      </button>

      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: 8 }}>
        Page {page} of {totalPages}
      </span>
    </nav>
  );
}
