import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, User as UserIcon, LogOut, LogIn, UserPlus } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo & Tagline */}
          <Link to="/" className="flex items-center space-x-3 text-decoration-none">
            <div className="w-9 h-9 bg-emerald-900 rounded-md flex items-center justify-center text-white font-bold shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-gray-900">AccessAI</span>
                <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded-full border border-emerald-200">
                  Pakistan
                </span>
              </div>
              <span className="text-xs text-gray-500 hidden sm:block">
                Every Opportunity, Within Everyone's Reach
              </span>
            </div>
          </Link>

          {/* Navigation Items */}
          <nav className="flex items-center space-x-3 sm:space-x-6">
            <Link
              to="/"
              className="text-sm font-medium text-gray-700 hover:text-emerald-900 transition-colors"
            >
              Overview
            </Link>

            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center space-x-1.5 text-sm font-medium text-gray-700 hover:text-emerald-900 transition-colors"
                >
                  <UserIcon className="w-4 h-4 text-emerald-800" />
                  <span>My Profile</span>
                </Link>
                <div className="h-4 w-px bg-gray-200 hidden sm:block" />
                <span className="text-xs text-gray-500 hidden md:block">
                  {user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 text-sm font-medium text-gray-600 hover:text-red-700 transition-colors py-1.5 px-3 rounded-md hover:bg-red-50"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center space-x-1.5 text-sm font-medium text-gray-700 hover:text-emerald-900 transition-colors py-1.5 px-3 rounded-md hover:bg-gray-100"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/register"
                  className="flex items-center space-x-1.5 text-sm font-medium text-white bg-emerald-900 hover:bg-emerald-950 transition-colors py-1.5 px-4 rounded-md shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};
