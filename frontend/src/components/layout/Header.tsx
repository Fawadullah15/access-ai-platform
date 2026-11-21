import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { Icon } from '../common/Icon';
import { useAuth } from '../../context/AuthContext';

export interface HeaderProps {
  overlay?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ overlay = false }) => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className={`topbar ${overlay ? 'overlay' : ''}`}>
      <Logo light={overlay} />

      <button
        type="button"
        className="mobile-menu"
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
      >
        <Icon name={open ? 'close' : 'menu'} />
      </button>

      <nav className={open ? 'open' : ''}>
        <Link
          to="/"
          className={isActive('/') ? 'active' : ''}
          onClick={() => setOpen(false)}
        >
          Home
        </Link>
        <Link
          to="/search"
          className={isActive('/search') ? 'active' : ''}
          onClick={() => setOpen(false)}
        >
          Opportunities
        </Link>
        <Link
          to="/assistant"
          className={isActive('/assistant') ? 'active' : ''}
          onClick={() => setOpen(false)}
        >
          AI Assistant
        </Link>
        {user?.role === 'admin' && (
          <Link
            to="/admin"
            className={isActive('/admin') ? 'active' : ''}
            onClick={() => setOpen(false)}
            style={{ color: '#0d8b68', fontWeight: 700 }}
          >
            Admin
          </Link>
        )}
        <button
          type="button"
          className="desktop-only"
          onClick={() => navigate('/search')}
        >
          Resources
        </button>
        <button
          type="button"
          className="desktop-only"
          onClick={() => navigate('/')}
        >
          About
        </button>
      </nav>

      <div className="header-actions">
        <button type="button" className="language">
          <Icon name="globe" size={17} /> English <span>⌄</span>
        </button>
        {user ? (
          <>
            <Link
              to="/profile"
              className={overlay ? 'ghost' : 'secondary'}
              style={{
                borderRadius: '30px',
                padding: '10px 17px',
                fontSize: '14px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Profile
            </Link>
            <button
              type="button"
              className={overlay ? 'ghost' : 'secondary'}
              onClick={handleLogout}
              style={{
                borderRadius: '30px',
                padding: '10px 17px',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="ghost"
              style={{
                borderRadius: '30px',
                padding: '10px 17px',
                fontSize: '14px',
                fontWeight: 600,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="primary small"
              style={{ textDecoration: 'none' }}
            >
              Create account
            </Link>
          </>
        )}
      </div>
    </header>
  );
};
