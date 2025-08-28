import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { User, LogOut, Menu } from 'lucide-react';
import logo from '../../assets/logo.jpg';
const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    setError('');
    try {
      const success = await logout();
      if (!success) {
        setError('Logout failed. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during logout.');
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="bg-blue-800 text-white shadow-sm border-b border-blue-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-3">
            <img
              src={logo}
              alt="R&D Idea Bridge Logo"
              className="h-10 w-auto rounded-lg object-contain"
            />
            <div>
              <span className="text-xl font-bold text-white">R&D Idea Bridge</span>
              <p className="text-xs text-yellow-400 -mt-1">Connecting Innovation</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-white hover:text-yellow-400 font-medium transition-colors">
              Home
            </Link>
            <Link to="/projects" className="text-white hover:text-yellow-400 font-medium transition-colors">
              Projects
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to={user?.role === 'entrepreneur' ? '/entrepreneur-dashboard' : user?.role === 'admin' ? '/admin-dashboard' : '/investor-dashboard'}
                  className="text-white hover:text-yellow-400 font-medium transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="text-white hover:text-yellow-400 font-medium transition-colors"
                >
                  Profile
                </Link>
                {user?.role === 'entrepreneur' && (
                  <Link
                    to="/create-project"
                    className="text-white hover:text-yellow-400 font-medium transition-colors"
                  >
                    Create Project
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="text-white hover:text-yellow-400 font-medium transition-colors">
                  Login
                </Link>

                                <Link to="/About" className="text-white hover:text-yellow-400 font-medium transition-colors">
                  About us
                </Link>
                <Link
                  to="/register"
                  className="bg-yellow-400 text-blue-800 px-4 py-2 rounded-lg hover:bg-yellow-500 hover:text-blue-900 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>

          {isAuthenticated && (
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-white" />
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-white">{user?.name}</p>
                  <p className="text-xs text-yellow-400 capitalize">{user?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 text-white hover:text-yellow-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}

          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-white hover:text-yellow-400 focus:outline-none"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <nav className="md:hidden bg-blue-800 border-t border-blue-200">
            <div className="px-4 py-2 space-y-2">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="block text-white hover:text-yellow-400 font-medium transition-colors"
              >
                Home
              </Link>
              <Link
                to="/projects"
                onClick={() => setIsMenuOpen(false)}
                className="block text-white hover:text-yellow-400 font-medium transition-colors"
              >
                Projects
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to={user?.role === 'entrepreneur' ? '/entrepreneur-dashboard' : user?.role === 'admin' ? '/admin-dashboard' : '/investor-dashboard'}
                    onClick={() => setIsMenuOpen(false)}
                    className="block text-white hover:text-yellow-400 font-medium transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="block text-white hover:text-yellow-400 font-medium transition-colors"
                  >
                    Profile
                  </Link>
                  {user?.role === 'entrepreneur' && (
                    <Link
                      to="/create-project"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-white hover:text-yellow-400 font-medium transition-colors"
                    >
                      Create Project
                    </Link>
                  )}
                  <button
                    onClick={async () => {
                      await handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center space-x-1 text-white hover:text-yellow-400 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="block text-white hover:text-yellow-400 font-medium transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="block bg-yellow-400 text-blue-800 px-4 py-2 rounded-lg hover:bg-yellow-500 hover:text-blue-900 transition-colors"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="bg-blue-900 border border-blue-200 text-yellow-400 px-4 py-2 rounded-lg">
            {error}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;