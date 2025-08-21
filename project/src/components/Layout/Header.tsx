import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Lightbulb, User, LogOut } from 'lucide-react';

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-white shadow-sm border-b border-blue-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-3">
            <div className="bg-blue-800 p-2 rounded-lg">
              <Lightbulb className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-blue-800">R&D Idea Bridge</span>
              <p className="text-xs text-yellow-400 -mt-1">Connecting Innovation</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-blue-800 hover:text-yellow-400 font-medium transition-colors">
              Home
            </Link>
            {isAuthenticated ? (
              <>
                <Link 
                  to={user?.role === 'entrepreneur' ? '/entrepreneur-dashboard' : '/investor-dashboard'} 
                  className="text-blue-800 hover:text-yellow-400 font-medium transition-colors"
                >
                  Dashboard
                </Link>
                <Link to="/projects" className="text-blue-800 hover:text-yellow-400 font-medium transition-colors">
                  Projects
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="text-blue-800 hover:text-yellow-400 font-medium transition-colors">
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>

          {isAuthenticated && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-blue-800" />
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-blue-800">{user?.name}</p>
                  <p className="text-xs text-yellow-400 capitalize">{user?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 text-blue-800 hover:text-yellow-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;