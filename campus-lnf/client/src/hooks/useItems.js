/**
 * hooks/useItems.js
 * Custom hook that fetches items from the API with optional filters.
 * Handles loading, error, debounce, and re-fetch on filter changes.
 *
 * Usage:
 *   const { items, loading, error, refetch } = useItems({ search, category, location });
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

/**
 * @param {object} filters
 * @param {string} filters.search      - keyword search term
 * @param {string} filters.category    - 'lost' | 'found' | ''
 * @param {string} filters.location    - location string
 * @param {number} [debounceMs=300]    - debounce delay for search
 */
export function useItems({ search = '', category = '', location = '' } = {}, debounceMs = 300) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const abortRef = useRef(null); // for cancelling in-flight requests

  // Debounced search value
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), debounceMs);
    return () => clearTimeout(t);
  }, [search, debounceMs]);

  const fetchItems = useCallback(async () => {
    // Cancel previous request if still pending
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (category) params.append('category', category);
      if (location) params.append('location', location);

      const { data } = await api.get(`/items?${params}`, {
        signal: abortRef.current.signal,
      });
      setItems(data.items || []);
    } catch (err) {
      // Ignore abort errors — they're intentional
      if (err.name === 'CanceledError' || err.name === 'AbortError') return;
      setError(err.response?.data?.message || 'Failed to load items.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, location]);

  useEffect(() => {
    fetchItems();
    // Cleanup: abort on unmount
    return () => { if (abortRef.current) abortRef.current.abort(); };
  }, [fetchItems]);

  return { items, loading, error, refetch: fetchItems };
}

/**
 * useMyItems — fetch only the current user's items (requires auth)
 */
export function useMyItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMyItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/items/my');
      setItems(data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMyItems(); }, [fetchMyItems]);

  // Optimistic delete helper
  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((it) => it._id !== id));
  }, []);

  // Optimistic status update helper
  const updateItemStatus = useCallback((id, newStatus) => {
    setItems((prev) =>
      prev.map((it) => (it._id === id ? { ...it, status: newStatus } : it))
    );
  }, []);

  return { items, loading, error, refetch: fetchMyItems, removeItem, updateItemStatus };
}
