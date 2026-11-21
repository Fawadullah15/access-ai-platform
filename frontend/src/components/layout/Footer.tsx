import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';

export const Footer: React.FC = () => {
  return (
    <footer>
      <div>
        <Logo light />
        <p>Making every opportunity easier to find, understand and pursue.</p>
      </div>
      <div>
        <strong>Explore</strong>
        <Link to="/search">Opportunities</Link>
        <Link to="/assistant">AI assistant</Link>
        <Link to="/saved">Saved</Link>
      </div>
      <div>
        <strong>Account</strong>
        <Link to="/login">Sign in</Link>
        <Link to="/register">Create account</Link>
        <Link to="/profile">Profile</Link>
      </div>
      <div>
        <strong>Languages</strong>
        <span>English</span>
        <span>اردو</span>
        <span>پښتو</span>
      </div>
      <small>© {new Date().getFullYear()} AccessAI. Built with purpose in Pakistan.</small>
    </footer>
  );
};
