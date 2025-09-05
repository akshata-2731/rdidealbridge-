import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { LogIn, Users, Megaphone, ArrowLeft, Eye, EyeOff, AlertCircle } from 'lucide-react';

const StaffLogin: React.FC = () => {
  const { staffLogin } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [roleSelection, setRoleSelection] = useState(true);
  const [selectedRole, setSelectedRole] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await staffLogin(formData.email, formData.password, selectedRole as 'employee' | 'brand_ambassador');
      if (selectedRole === 'employee') {
        navigate('/employee-dashboard');
      } else {
        navigate('/brand-ambassador-dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to log in');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    setRoleSelection(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-white to-green-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-white/80 backdrop-blur-md shadow-2xl rounded-2xl border border-gray-200 p-8"
      >
        {roleSelection ? (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900">
                Staff Login
              </h2>
              <p className="mt-2 text-gray-600">
                Please select your role to continue
              </p>
            </div>

            <div className="grid gap-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => handleRoleSelect("employee")}
                className="flex flex-col items-center p-6 bg-white border border-gray-200 rounded-xl shadow-md hover:shadow-lg transition"
              >
                <Users className="w-12 h-12 text-green-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Employee
                </h3>
                <p className="mt-1 text-sm text-gray-600 text-center">
                  Access internal tools and manage platform operations.
                </p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => handleRoleSelect("brand_ambassador")}
                className="flex flex-col items-center p-6 bg-white border border-gray-200 rounded-xl shadow-md hover:shadow-lg transition"
              >
                <Megaphone className="w-12 h-12 text-green-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">Brand Ambassador</h3>
                <p className="mt-1 text-sm text-gray-600 text-center">
                  Represent our platform and connect with the community.
                </p>
              </motion.button>
            </div>

            <div className="text-center">
              <Link
                to="/login"
                className="text-green-600 hover:text-green-700 text-sm"
              >
                Log in as Entrepreneur/Investor
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900">
                {selectedRole === "employee"
                  ? "Employee Login"
                  : "Brand Ambassador Login"}
              </h2>
              <p className="mt-2 text-gray-600">Sign in to your account</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center space-x-2"
              >
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter your password"
                    className="w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-500" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-500" />
                    )}
                  </button>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={loading}
                className="w-full py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center"
              >
                <LogIn className="w-5 h-5 mr-2" />
                {loading ? "Signing in..." : "Sign In"}
              </motion.button>
            </form>

            <div className="flex justify-between items-center text-sm text-gray-600 mt-4">
              <button
                type="button"
                onClick={() => setRoleSelection(true)}
                className="flex items-center text-green-600 hover:underline"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </button>
              <Link
                to="/login"
                className="text-green-600 hover:text-green-700"
              >
                Entrepreneur/Investor Login
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default StaffLogin;