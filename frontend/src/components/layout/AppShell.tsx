import React, { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useInRouterContext } from 'react-router-dom';
import { Logo } from '../common/Logo';
import { Icon } from '../common/Icon';
import { useAuth } from '../../context/AuthContext';

export interface AppShellProps {
  children: ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const inRouter = useInRouterContext();
  const location = inRouter ? useLocation() : { pathname: '/profile' };
  const navigate = inRouter ? useNavigate() : () => {};
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: 'grid', label: 'Overview' },
    { path: '/search', icon: 'search', label: 'Find opportunities' },
    { path: '/saved', icon: 'bookmark', label: 'Saved & applications' },
    { path: '/assistant', icon: 'spark', label: 'AI assistant' },
    { path: '/profile', icon: 'user', label: 'My profile' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getInitials = () => {
    if (user?.email) {
      return user.email.slice(0, 2).toUpperCase();
    }
    return 'GV';
  };

  const displayName = user?.email?.split('@')[0] || 'Guest Visitor';
  const roleSubtitle = user ? `${user.role || 'Member'} · Pakistan` : 'Public Access · Pakistan';

  return (
    <div className="app-shell">
      <aside>
        <Logo />
        <div className="side-user">
          <span>{getInitials()}</span>
          <div>
            <strong>{displayName}</strong>
            <small>{roleSubtitle}</small>
          </div>
        </div>
        <nav>
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === '/profile' && location.pathname === '/onboarding');

            if (inRouter) {
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={isActive ? 'active' : ''}
                  style={{ textDecoration: 'none' }}
                >
                  <Icon name={item.icon} size={19} />
                  {item.label}
                </Link>
              );
            }

            return (
              <a
                key={item.path}
                href={item.path}
                className={isActive ? 'active' : ''}
                style={{ textDecoration: 'none' }}
              >
                <Icon name={item.icon} size={19} />
                {item.label}
              </a>
            );
          })}
        </nav>
        <div className="side-bottom">
          <button type="button">
            <Icon name="globe" size={18} /> English <span>⌄</span>
          </button>
          {user ? (
            <button type="button" onClick={handleLogout}>
              <Icon name="logout" size={18} /> Sign out
            </button>
          ) : (
            <button type="button" onClick={() => navigate('/login')}>
              <Icon name="user" size={18} /> Sign in
            </button>
          )}
        </div>
      </aside>

      <main className="workspace">
        <div className="mobile-appbar">
          <Logo />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <Icon name={mobileMenuOpen ? 'close' : 'menu'} />
          </button>
        </div>

        {mobileMenuOpen && (
          <div
            style={{
              padding: '12px 16px 20px',
              background: '#0a1c38',
              borderRadius: '10px',
              marginBottom: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {navItems.map((item) => (
              inRouter ? (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    color: 'white',
                    textDecoration: 'none',
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '14px',
                  }}
                >
                  <Icon name={item.icon} size={18} />
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.path}
                  href={item.path}
                  style={{
                    color: 'white',
                    textDecoration: 'none',
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '14px',
                  }}
                >
                  <Icon name={item.icon} size={18} />
                  {item.label}
                </a>
              )
            ))}
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  color: '#f87171',
                  background: 'none',
                  border: 'none',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '14px',
                  textAlign: 'left',
                }}
              >
                <Icon name="logout" size={18} />
                Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                style={{
                  color: '#60a5fa',
                  background: 'none',
                  border: 'none',
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '14px',
                  textAlign: 'left',
                }}
              >
                <Icon name="user" size={18} />
                Sign in
              </button>
            )}
          </div>
        )}

        {children}
      </main>
    </div>
  );
};
