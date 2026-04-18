/**
 * components/ContactForm.js
 * Simple in-app contact form that composes a mailto: link.
 * No backend required — opens the user's email client pre-filled.
 * Falls back gracefully if mailto: is unavailable.
 */

import { useState } from 'react';
import Alert from './Alert';

export default function ContactForm({ posterName, posterEmail, itemTitle, itemCategory }) {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const MAX = 500;

  const handleSend = () => {
    if (!message.trim()) {
      setError('Please write a message before sending.');
      return;
    }
    setError('');

    const subject = encodeURIComponent(
      `Re: ${itemCategory === 'lost' ? 'Lost' : 'Found'} item — ${itemTitle} [Campus L&F]`
    );
    const body = encodeURIComponent(
      `Hi ${posterName},\n\n${message.trim()}\n\n— via Campus Lost & Found Portal`
    );

    const mailto = `mailto:${posterEmail}?subject=${subject}&body=${body}`;

    // Open mailto link
    const a = document.createElement('a');
    a.href = mailto;
    a.click();

    setSent(true);
    setMessage('');
  };

  if (sent) {
    return (
      <Alert
        type="success"
        message="Your email client should have opened with the message pre-filled. Check your drafts if it didn't appear."
        onClose={() => setSent(false)}
      />
    );
  }

  return (
    <div>
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <label
        htmlFor="contact-msg"
        style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6 }}
      >
        Your message to {posterName.split(' ')[0]}
      </label>

      <textarea
        id="contact-msg"
        className="form-textarea"
        rows={4}
        maxLength={MAX}
        placeholder={`Hi ${posterName.split(' ')[0]}, I think I found your ${itemTitle}…`}
        value={message}
        onChange={(e) => { setMessage(e.target.value); setError(''); }}
        style={{ fontSize: '0.88rem' }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          {message.length}/{MAX}
        </span>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSend}
          disabled={!message.trim()}
        >
          ✉️ Open in Email
        </button>
      </div>

      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8 }}>
        This will open your email client with the message pre-filled.
      </p>
    </div>
  );
}
