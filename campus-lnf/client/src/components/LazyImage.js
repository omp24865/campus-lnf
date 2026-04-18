/**
 * components/LazyImage.js
 * Image with:
 *  - native lazy loading (loading="lazy")
 *  - fade-in transition once loaded
 *  - graceful fallback to an emoji placeholder on error
 */

import { useState } from 'react';

export default function LazyImage({
  src,
  alt = '',
  className = '',
  style = {},
  fallbackEmoji = '📦',
  fallbackStyle = {},
}) {
  const [loaded, setLoaded]   = useState(false);
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={className}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          color: 'var(--text-muted)',
          background: 'var(--surface-2)',
          ...fallbackStyle,
          ...style,
        }}
        aria-label={alt || 'No image'}
      >
        {fallbackEmoji}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      style={{
        opacity: loaded ? 1 : 0,
        transition: 'opacity 0.3s ease',
        ...style,
      }}
      onLoad={() => setLoaded(true)}
      onError={() => setErrored(true)}
    />
  );
}
