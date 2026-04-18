/**
 * components/Spinner.js — Loading indicator.
 * Pass `fullPage` prop to centre it in the viewport.
 */

export default function Spinner({ fullPage = false }) {
  return (
    <div className={`spinner-wrap${fullPage ? ' full-page' : ''}`}>
      <div className="spinner" role="status" aria-label="Loading" />
    </div>
  );
}
