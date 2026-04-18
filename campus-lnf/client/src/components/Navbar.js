/**
 * components/Navbar.js
 * Top navigation bar with auth-aware links and dark mode toggle.
 */

import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('lnf_theme') === 'dark');

  // Apply/remove dark theme on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('lnf_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          Campus <span>L&amp;F</span>
        </Link>

        {/* Nav links */}
        <div className="navbar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end>
            Browse
          </NavLink>

          {user ? (
            <>
              <NavLink
                to="/post"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                + Post Item
              </NavLink>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Dashboard
              </NavLink>
              <button className="nav-btn nav-btn-outline" onClick={handleLogout}>
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn nav-btn-outline">Log In</Link>
              <Link to="/register" className="nav-btn nav-btn-primary">Sign Up</Link>
            </>
          )}

          {/* Dark Mode Toggle */}
          <button
            className="theme-toggle"
            onClick={() => setDark((d) => !d)}
            title="Toggle dark mode"
            aria-label="Toggle dark mode"
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </nav>
  );
}
