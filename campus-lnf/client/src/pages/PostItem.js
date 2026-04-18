/**
 * pages/PostItem.js
 * Protected form to submit a new lost or found item with image upload.
 */

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const LOCATIONS = [
  'Library', 'Cafeteria', 'Main Gate', 'Hostel', 'Lab Block',
  'Sports Ground', 'Admin Block', 'Parking Lot', 'Auditorium', 'Canteen', 'Other',
];

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'lost',
  location: '',
  date: new Date().toISOString().split('T')[0], // today
};

export default function PostItem() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  // Handle image file selection
  const handleImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB.');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  };

  const handleFileInput = (e) => handleImageFile(e.target.files[0]);

  // Drag & drop handlers
  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleImageFile(e.dataTransfer.files[0]);
  };

  const validate = () => {
    if (!form.title.trim()) return 'Title is required.';
    if (!form.description.trim()) return 'Description is required.';
    if (!form.location) return 'Please select a location.';
    if (!form.date) return 'Date is required.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Use FormData to support file upload
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      if (imageFile) formData.append('image', imageFile);

      const { data } = await api.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess('Item posted successfully! Redirecting…');
      setTimeout(() => navigate(`/items/${data.item._id}`), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post item. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: 680 }}>
      <div className="page-header">
        <h1 className="page-title">Post an Item</h1>
        <p className="page-subtitle">
          Fill in the details below to report a lost or found item on campus.
        </p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}
      {success && <div className="alert alert-success">✅ {success}</div>}

      <div className="card" style={{ padding: 28 }}>
        <form onSubmit={handleSubmit} encType="multipart/form-data" noValidate>

          {/* Category toggle */}
          <div className="form-group">
            <label className="form-label">Category *</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['lost', 'found'].map((cat) => (
                <label
                  key={cat}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '10px 16px',
                    borderRadius: 'var(--radius-sm)',
                    border: `2px solid ${form.category === cat ? (cat === 'lost' ? 'var(--lost)' : 'var(--found)') : 'var(--border)'}`,
                    background: form.category === cat ? (cat === 'lost' ? 'var(--lost-light)' : 'var(--found-light)') : 'var(--surface)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    color: form.category === cat ? (cat === 'lost' ? 'var(--lost)' : 'var(--found)') : 'var(--text-secondary)',
                    transition: 'all var(--transition)',
                  }}
                >
                  <input
                    type="radio"
                    name="category"
                    value={cat}
                    checked={form.category === cat}
                    onChange={handleChange}
                    style={{ display: 'none' }}
                  />
                  {cat === 'lost' ? '🔴' : '🟢'} {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </label>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="title">Item title *</label>
            <input
              id="title"
              name="title"
              type="text"
              className="form-input"
              placeholder="e.g., Blue Samsung Phone, Black Wallet"
              value={form.title}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              className="form-textarea"
              placeholder="Describe the item — colour, brand, distinguishing features, what was inside, etc."
              value={form.description}
              onChange={handleChange}
              maxLength={500}
              rows={4}
              required
            />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              {form.description.length}/500
            </p>
          </div>

          {/* Location & Date — 2-column */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="location">Location *</label>
              <select
                id="location"
                name="location"
                className="form-select"
                value={form.location === '' || LOCATIONS.includes(form.location) ? form.location : 'Other'}
                onChange={(e) => {
                  if (e.target.value === 'Other') {
                    setForm((prev) => ({ ...prev, location: '' }));
                  } else {
                    handleChange(e);
                  }
                }}
                required
              >
                <option value="">Select location</option>
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              {/* Show free-text input when Other is selected */}
              {!LOCATIONS.slice(0, -1).includes(form.location) && (
                <input
                  type="text"
                  name="location"
                  className="form-input"
                  style={{ marginTop: 8 }}
                  placeholder="Describe the location…"
                  value={LOCATIONS.includes(form.location) ? '' : form.location}
                  onChange={handleChange}
                  maxLength={100}
                />
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="date">Date *</label>
              <input
                id="date"
                name="date"
                type="date"
                className="form-input"
                value={form.date}
                onChange={handleChange}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          <hr className="section-divider" />

          {/* Image Upload */}
          <div className="form-group">
            <label className="form-label">Photo (optional, max 5MB)</label>

            {imagePreview ? (
              <div style={{ position: 'relative' }}>
                <img src={imagePreview} alt="Preview" className="upload-preview" />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); fileRef.current.value = ''; }}
                  style={{
                    position: 'absolute', top: 8, right: 8,
                    background: 'rgba(0,0,0,0.55)', color: '#fff',
                    border: 'none', borderRadius: '50%',
                    width: 28, height: 28, cursor: 'pointer', fontSize: '0.85rem',
                  }}
                  aria-label="Remove image"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div
                className={`upload-zone${dragging ? ' dragging' : ''}`}
                onClick={() => fileRef.current.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && fileRef.current.click()}
                aria-label="Upload image"
              >
                <p style={{ fontSize: '2rem' }}>📷</p>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                  Click to upload or drag & drop an image
                </p>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  JPG, PNG, WEBP — max 5MB
                </p>
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileInput}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? 'Posting…' : `📢 Post ${form.category === 'lost' ? 'Lost' : 'Found'} Item`}
          </button>
        </form>
      </div>
    </div>
  );
}
