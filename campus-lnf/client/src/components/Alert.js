/**
 * components/Alert.js
 * Reusable alert/notification banner.
 * type: 'error' | 'success' | 'info'
 * onClose: optional dismiss handler
 */

const ICONS = { error: '⚠️', success: '✅', info: 'ℹ️' };

export default function Alert({ type = 'info', message, onClose }) {
  if (!message) return null;

  return (
    <div className={`alert alert-${type}`} role="alert">
      <span>{ICONS[type]}</span>
      <span style={{ flex: 1 }}>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Dismiss"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'inherit',
            opacity: 0.7,
            fontSize: '1rem',
            padding: '0 2px',
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}
