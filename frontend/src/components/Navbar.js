import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav style={{
      background: 'white', borderBottom: '1px solid var(--gray-200)',
      position: 'sticky', top: 0, zIndex: 100, boxShadow: 'var(--shadow-sm)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: 60, gap: 24 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 32, height: 32, background: 'var(--purple)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 16
          }}>📅</div>
          <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--gray-900)' }}>CampusEventHub</span>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          <Link to="/events" className="btn btn-ghost"
            style={{ color: isActive('/events') ? 'var(--purple)' : 'var(--gray-600)', fontWeight: isActive('/events') ? 600 : 400 }}>
            Events
          </Link>
          {user && (
            <Link to="/dashboard" className="btn btn-ghost"
              style={{ color: isActive('/dashboard') ? 'var(--purple)' : 'var(--gray-600)', fontWeight: isActive('/dashboard') ? 600 : 400 }}>
              Dashboard
            </Link>
          )}
          {(user?.role === 'super_admin' || user?.role === 'college_admin') && (
            <Link to="/admin" className="btn btn-ghost"
              style={{ color: isActive('/admin') ? 'var(--purple)' : 'var(--gray-600)', fontWeight: isActive('/admin') ? 600 : 400 }}>
              Admin Panel
            </Link>
          )}
        </div>

        {/* User area */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <div style={{ textAlign: 'right', display: window.innerWidth > 640 ? 'block' : 'none' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--gray-800)' }}>{user.name}</div>
              <div style={{ fontSize: 12, color: 'var(--gray-500)', textTransform: 'capitalize' }}>{user.role?.replace('_', ' ')}</div>
            </div>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: 'var(--purple)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 600, fontSize: 14, flexShrink: 0
            }}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ color: 'var(--gray-500)' }}>
              Sign out
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <Link to="/login" className="btn btn-secondary btn-sm">Sign in</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
