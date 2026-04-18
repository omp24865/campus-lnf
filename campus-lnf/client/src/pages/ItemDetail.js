/**
 * pages/ItemDetail.js
 * Full detail view for a single item.
 * Uses LazyImage, ContactForm, MatchedItems, and useNotification.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api           from '../services/api';
import { useAuth }   from '../context/AuthContext';
import { useNotification } from '../hooks/useNotification';
import MatchedItems  from '../components/MatchedItems';
import ContactForm   from '../components/ContactForm';
import LazyImage     from '../components/LazyImage';
import Alert         from '../components/Alert';
import Spinner       from '../components/Spinner';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    weekday:'long', day:'numeric', month:'long', year:'numeric',
  });

export default function ItemDetail() {
  const { id }      = useParams();
  const { user }    = useAuth();
  const navigate    = useNavigate();
  const { notification, notify, clearNotification } = useNotification();

  const [item,          setItem]          = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showContact,   setShowContact]   = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const { data } = await api.get(`/items/${id}`);
        setItem(data.item);
      } catch (err) {
        setError(err.response?.data?.message || 'Item not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const isOwner = user && item && user.id === item.userId._id;

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    setActionLoading(true);
    try {
      await api.delete(`/items/${id}`);
      navigate('/dashboard');
    } catch (err) {
      notify(err.response?.data?.message || 'Delete failed.', 'error');
      setActionLoading(false);
    }
  };

  const handleStatusToggle = async () => {
    const newStatus = item.status === 'open' ? 'claimed' : 'open';
    setActionLoading(true);
    try {
      const { data } = await api.put(`/items/${id}/status`, { status: newStatus });
      setItem(data.item);
      notify(`Item marked as "${newStatus}" ✅`, 'success');
    } catch (err) {
      notify(err.response?.data?.message || 'Status update failed.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Spinner fullPage />;

  if (error) {
    return (
      <div className="page-wrapper" style={{ textAlign:'center', paddingTop:80 }}>
        <p style={{ fontSize:'3rem' }}>😕</p>
        <h2 style={{ marginBottom:8 }}>Oops!</h2>
        <p style={{ color:'var(--text-secondary)', marginBottom:20 }}>{error}</p>
        <Link to="/" className="btn btn-primary">← Back to Browse</Link>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Breadcrumb */}
      <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:20 }}>
        <Link to="/" style={{ color:'var(--accent)' }}>Browse</Link>
        {' › '}{item.title}
      </p>

      <Alert type={notification.type} message={notification.message} onClose={clearNotification} />

      <div className="item-detail-grid">
        {/* ── Left: image + info ── */}
        <div>
          <LazyImage
            src={item.image}
            alt={item.title}
            className="item-detail-image"
            style={{ width:'100%', maxHeight:420, objectFit:'cover', borderRadius:'var(--radius-md)', border:'1px solid var(--border)' }}
            fallbackStyle={{ height:260, borderRadius:'var(--radius-md)', border:'1px solid var(--border)' }}
            fallbackEmoji="📦"
          />

          {/* Title & badges */}
          <div style={{ marginTop:24, marginBottom:16, display:'flex', alignItems:'flex-start', gap:12, flexWrap:'wrap' }}>
            <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.8rem', flex:1, lineHeight:1.2 }}>
              {item.title}
            </h1>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', paddingTop:4 }}>
              <span className={`badge badge-${item.category}`}>
                {item.category === 'lost' ? '🔴' : '🟢'} {item.category}
              </span>
              <span className={`badge badge-${item.status}`}>
                {item.status === 'open' ? '🔵 Open' : '✓ Claimed'}
              </span>
            </div>
          </div>

          <p style={{ color:'var(--text-secondary)', lineHeight:1.7, marginBottom:24 }}>
            {item.description}
          </p>

          {/* Meta list */}
          <ul className="item-meta-list">
            <li>
              <span className="meta-icon">📍</span>
              <span className="meta-label">Location</span>
              <span className="meta-value">{item.location}</span>
            </li>
            <li>
              <span className="meta-icon">📅</span>
              <span className="meta-label">Date</span>
              <span className="meta-value">{formatDate(item.date)}</span>
            </li>
            <li>
              <span className="meta-icon">📆</span>
              <span className="meta-label">Posted</span>
              <span className="meta-value">{formatDate(item.createdAt)}</span>
            </li>
            <li>
              <span className="meta-icon">👤</span>
              <span className="meta-label">By</span>
              <span className="meta-value">{item.userId?.name}</span>
            </li>
          </ul>

          {/* Owner actions */}
          {isOwner && (
            <div style={{ display:'flex', gap:10, marginTop:24, flexWrap:'wrap' }}>
              <button
                className={`btn ${item.status === 'open' ? 'btn-success' : 'btn-outline'}`}
                onClick={handleStatusToggle}
                disabled={actionLoading}
              >
                {item.status === 'open' ? '✓ Mark as Claimed' : '↩ Reopen'}
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={actionLoading}
              >
                🗑 Delete
              </button>
            </div>
          )}
        </div>

        {/* ── Right: contact + matches ── */}
        <div>
          {/* Contact card */}
          <div className="sidebar-card">
            <p className="sidebar-title">📬 Contact Poster</p>

            {/* Poster avatar row */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
              <div style={{
                width:42, height:42, borderRadius:'50%',
                background:'var(--accent-light)', color:'var(--accent)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontWeight:700, fontSize:'1rem', flexShrink:0,
              }}>
                {item.userId?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight:600, fontSize:'0.95rem' }}>{item.userId?.name}</p>
                <p style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>
                  {user ? item.userId?.email : 'Log in to see email'}
                </p>
              </div>
            </div>

            {user && !isOwner ? (
              <>
                {/* Toggle contact form */}
                <button
                  className="btn btn-outline btn-full"
                  style={{ justifyContent:'center', marginBottom: showContact ? 14 : 0 }}
                  onClick={() => setShowContact((v) => !v)}
                >
                  {showContact ? '✕ Hide form' : '✉️ Send Message'}
                </button>

                {showContact && (
                  <div style={{ marginTop:4 }}>
                    <ContactForm
                      posterName={item.userId?.name}
                      posterEmail={item.userId?.email}
                      itemTitle={item.title}
                      itemCategory={item.category}
                    />
                  </div>
                )}
              </>
            ) : !user ? (
              <Link to="/login" className="btn btn-primary btn-full" style={{ justifyContent:'center' }}>
                Log In to Contact
              </Link>
            ) : (
              <p style={{ fontSize:'0.84rem', color:'var(--text-muted)' }}>
                This is your post.
              </p>
            )}
          </div>

          {/* Auto-match suggestions */}
          {item.status === 'open' && (
            <div style={{ marginTop:16 }}>
              <MatchedItems
                title={item.title}
                category={item.category}
                location={item.location}
              />
            </div>
          )}

          <div style={{ marginTop:16 }}>
            <Link to="/" className="btn btn-outline btn-full" style={{ justifyContent:'center' }}>
              ← Back to Browse
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
