/**
 * hooks/useNotification.js
 * Manages a timed notification message (auto-clears after a delay).
 *
 * Usage:
 *   const { notification, notify, clearNotification } = useNotification();
 *   notify('Item deleted!', 'success', 3000);
 *   ...
 *   <Alert type={notification.type} message={notification.message} onClose={clearNotification} />
 */

import { useState, useCallback, useRef } from 'react';

export function useNotification(defaultDuration = 3000) {
  const [notification, setNotification] = useState({ message: '', type: 'success' });
  const timerRef = useRef(null);

  const notify = useCallback((message, type = 'success', duration = defaultDuration) => {
    // Clear any existing timer
    if (timerRef.current) clearTimeout(timerRef.current);

    setNotification({ message, type });

    timerRef.current = setTimeout(() => {
      setNotification({ message: '', type: 'success' });
    }, duration);
  }, [defaultDuration]);

  const clearNotification = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setNotification({ message: '', type: 'success' });
  }, []);

  return { notification, notify, clearNotification };
}
