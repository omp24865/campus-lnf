/**
 * pages/Dashboard.js
 * Logged-in user's personal dashboard.
 * Uses useMyItems + useNotification custom hooks.
 */

import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useMyItems } from '../hooks/useItems';
import { useNotification } from '../hooks/useNotification';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { useState } from 'react';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const getEmoji = (title = '') => {
  const t = title.toLowerCase();
  if (t.includes('phone') || t.includes('mobile')) return '📱';
  if (t.includes('wallet')) return '👛';
  if (t.includes('key')) return '🔑';
  if (t.includes('bag') || t.includes('backpack')) return '🎒';
  if (t.includes('laptop')) return '💻';
  if (t.includes('book')) return '📚';
  if (t.includes('card') || t.includes('id')) return '💳';
  if (t.includes('glasses')) return '👓';
  return '📦';
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items, loading, error, removeItem, updateItemStatus } = useMyItems();
  const { notification, notify, clearNotification } = useNotification();
  const [actionId, setActionId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;
    setActionId(id);
    try {
      await api.delete(`/items/${id}`);
      removeItem(id);
      notify('Item deleted successfully.', 'success');
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleStatusToggle = async (item) => {
    const newStatus = item.status === 'open' ? 'claimed' : 'open';
    setActionId(item._id);
    try {
      await api.put(`/items/${item._id}/status`, { status: newStatus });
      updateItemStatus(item._id, newStatus);
      notify(`Item marked as "${newStatus}" ✅`, 'success');
    } catch (err) {
      notify(err.response?.data?.message || 'Status update failed.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const openItems = items.filter((i) => i.status === 'open');
  const claimedItems = items.filter((i) => i.status === 'claimed');

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-title">My Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name?.split(' ')[0]}! Manage your posts below.</p>
        </div>
        <Link to="/post" className="btn btn-primary">+ Post New Item</Link>
      </div>

      <Alert type={notification.type} message={notification.message} onClose={clearNotification} />
      {error && <Alert type="error" message={error} />}

      {/* Stats row */}
      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 32 }}>
          {[
            { label: 'Total Posts', value: items.length, icon: '📋' },
            { label: 'Open', value: openItems.length, icon: '🔵' },
            { label: 'Claimed', value: claimedItems.length, icon: '✅' },
          ].map((stat) => (
            <div key={stat.label} className="sidebar-card" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.6rem', marginBottom: 4 }}>{stat.icon}</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stat.value}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <p className="empty-state-title">No posts yet</p>
          <p className="empty-state-sub">You haven't posted any lost or found items.</p>
          <Link to="/post" className="btn btn-primary">+ Post Your First Item</Link>
        </div>
      ) : (
        <>
          {openItems.length > 0 && (
            <section style={{ marginBottom: 36 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                🔵 Open Items
                <span style={{ fontSize: '0.8rem', background: 'var(--accent-light)', color: 'var(--accent)', padding: '2px 8px', borderRadius: 999 }}>
                  {openItems.length}
                </span>
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {openItems.map((item) => (
                  <DashboardRow
                    key={item._id}
                    item={item}
                    isActing={actionId === item._id}
                    onView={() => navigate(`/items/${item._id}`)}
                    onToggle={() => handleStatusToggle(item)}
                    onDelete={() => handleDelete(item._id)}
                  />
                ))}
              </div>
            </section>
          )}

          {claimedItems.length > 0 && (
            <section>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                ✅ Claimed Items
                <span style={{ fontSize: '0.8rem', background: 'var(--claimed-light)', color: 'var(--claimed)', padding: '2px 8px', borderRadius: 999 }}>
                  {claimedItems.length}
                </span>
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {claimedItems.map((item) => (
                  <DashboardRow
                    key={item._id}
                    item={item}
                    isActing={actionId === item._id}
                    onView={() => navigate(`/items/${item._id}`)}
                    onToggle={() => handleStatusToggle(item)}
                    onDelete={() => handleDelete(item._id)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function DashboardRow({ item, isActing, onView, onToggle, onDelete }) {
  return (
    <div className="dashboard-item" style={{ opacity: isActing ? 0.6 : 1, transition: 'opacity 0.2s' }}>
      <div
        className="dashboard-thumb"
        onClick={onView}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onView()}
        style={{ cursor: 'pointer' }}
      >
        {item.image ? (
          <img src={item.image} alt={item.title} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
        ) : (
          <span style={{ fontSize: '1.5rem' }}>{getEmoji(item.title)}</span>
        )}
      </div>

      <div className="dashboard-item-info" onClick={onView} style={{ cursor: 'pointer' }}>
        <p className="dashboard-item-title">{item.title}</p>
        <p className="dashboard-item-sub">
          <span className={`badge badge-${item.category}`} style={{ fontSize: '0.7rem' }}>{item.category}</span>
          {' · '}📍 {item.location} · 📅 {formatDate(item.date)}
        </p>
      </div>

      <div className="dashboard-actions">
        <button
          className={`btn btn-sm ${item.status === 'open' ? 'btn-success' : 'btn-outline'}`}
          onClick={onToggle}
          disabled={isActing}
          title={item.status === 'open' ? 'Mark as claimed' : 'Reopen item'}
        >
          {item.status === 'open' ? '✓ Claimed' : '↩ Reopen'}
        </button>
        <button
          className="btn btn-sm btn-danger"
          onClick={onDelete}
          disabled={isActing}
          title="Delete item"
        >
          🗑
        </button>
      </div>
    </div>
  );
}
