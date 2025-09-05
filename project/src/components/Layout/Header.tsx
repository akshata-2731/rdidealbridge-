import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { User, LogOut, Menu, X, Briefcase } from "lucide-react";
import logo from "../../assets/logo.jpg";

const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [error, setError] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const userRole = user?.role || localStorage.getItem('userRole');

  const handleLogout = async () => {
    setError("");
    try {
      const success = await logout();
      if (!success) setError("Logout failed. Please try again.");
    } catch (err: any) {
      setError(err.message || "An error occurred during logout.");
    }
  };

  return (
    <header className="bg-blue-800 text-white shadow-md border-b border-blue-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <img
              src={logo}
              alt="R&D Idea Bridge Logo"
              className="h-10 w-auto rounded-lg object-contain"
            />
            <div>
              <span className="text-lg font-bold text-white">R&D Ideal Bridge</span>
              <p className="text-xs text-yellow-400 -mt-1">Connecting Innovation</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="hover:text-yellow-400 transition-colors">
              Home
            </Link>
            {isAuthenticated && ['admin', 'investor'].includes(userRole || '') && (
              <Link to="/projects" className="hover:text-yellow-400 transition-colors">
                Projects
              </Link>
            )}
            <Link to="/about" className="hover:text-yellow-400 transition-colors">
              About Us
            </Link>
            <Link to="/contact" className="hover:text-yellow-400 transition-colors">
              Contact
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to={
                    userRole === "entrepreneur"
                      ? "/entrepreneur-dashboard"
                      : userRole === "admin"
                      ? "/admin-dashboard"
                      : userRole === "investor"
                      ? "/investor-dashboard"
                      : userRole === "employee"
                      ? "/employee-dashboard"
                      : userRole === "brand_ambassador"
                      ? "/brand-ambassador-dashboard"
                      : "/"
                  }
                  className="hover:text-yellow-400 transition-colors"
                >
                  Dashboard
                </Link>
                <Link to="/profile" className="hover:text-yellow-400 transition-colors">
                  Profile
                </Link>
                {userRole === "entrepreneur" && (
                  <Link
                    to="/create-project"
                    className="hover:text-yellow-400 transition-colors"
                  >
                    Create Project
                  </Link>
                )}
              </>
            ) : (
              <>
                         <Link
                  to="/staff-login"
                  className="flex items-center hover:text-yellow-400 transition-colors"
                >
                  <Briefcase className="w-4 h-4 mr-1" />
                  Emp Login
                </Link>
                <Link to="/login" className="hover:text-yellow-400 transition-colors">
                  Login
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

          {/* User info (desktop only) */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <div className="hidden sm:block">
                  <p className="text-sm font-medium">{user?.name || 'User'}</p>
                  <p className="text-xs text-yellow-400 capitalize">{userRole || 'Unknown'}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 hover:text-yellow-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="hover:text-yellow-400 focus:outline-none"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <nav className="md:hidden bg-blue-800 border-t border-blue-200">
            <div className="px-4 py-4 space-y-3">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="block hover:text-yellow-400 transition-colors"
              >
                Home
              </Link>
              {isAuthenticated && ['admin', 'investor'].includes(userRole || '') && (
                <Link
                  to="/projects"
                  onClick={() => setIsMenuOpen(false)}
                  className="block hover:text-yellow-400 transition-colors"
                >
                  Projects
                </Link>
              )}
              <Link
                to="/about"
                onClick={() => setIsMenuOpen(false)}
                className="block hover:text-yellow-400 transition-colors"
                >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsMenuOpen(false)}
                className="block hover:text-yellow-400 transition-colors"
              >
                Contact
              </Link>

              {isAuthenticated ? (
                <>
                  <Link
                    to={
                      userRole === "entrepreneur"
                        ? "/entrepreneur-dashboard"
                        : userRole === "admin"
                        ? "/admin-dashboard"
                        : userRole === "investor"
                        ? "/investor-dashboard"
                        : userRole === "employee"
                        ? "/employee-dashboard"
                        : userRole === "brand_ambassador"
                        ? "/brand-ambassador-dashboard"
                        : "/"
                    }
                    onClick={() => setIsMenuOpen(false)}
                    className="block hover:text-yellow-400 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="block hover:text-yellow-400 transition-colors"
                  >
                    Profile
                  </Link>
                  {userRole === "entrepreneur" && (
                    <Link
                      to="/create-project"
                      onClick={() => setIsMenuOpen(false)}
                      className="block hover:text-yellow-400 transition-colors"
                    >
                      Create Project
                    </Link>
                  )}
                  <button
                    onClick={async () => {
                      await handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center space-x-1 hover:text-yellow-400 transition-colors"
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
                    className="block hover:text-yellow-400 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/staff-login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center hover:text-yellow-400 transition-colors"
                  >
                    <Briefcase className="w-4 h-4 mr-1" />
                    Staff Login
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

      {/* Error banner */}
      {error && (
        <div className="bg-blue-900 border-t border-blue-200 text-yellow-400 text-center py-2 text-sm">
          {error}
        </div>
      )}
    </header>
  );
};

export default Header;