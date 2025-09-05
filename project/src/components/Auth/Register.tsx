import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, AlertCircle, CheckCircle, ChevronDown, ChevronUp, Upload, X } from 'lucide-react';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'entrepreneur' as 'entrepreneur' | 'investor' | 'admin',
    adminCode: '',
    referralId: '',
    phone: '', // Added phone number
  });
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate('/payment');
    }
  }, [user, isAuthenticated, navigate]);

  const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        setError('Please select a valid image file (JPEG, PNG, JPG, GIF)');
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Profile picture must be less than 5MB');
        return;
      }

      setProfilePic(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfilePicPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeProfilePic = () => {
    setProfilePic(null);
    setProfilePicPreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!termsAccepted) {
      setError('You must accept the terms and conditions to register.');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (formData.role === 'admin' && formData.adminCode !== 'SECRET_ADMIN_CODE') {
      setError('Invalid admin code');
      setLoading(false);
      return;
    }

    // Validate phone number (optional but if provided, validate format)
    if (formData.phone && !/^\+?[1-9]\d{1,14}$/.test(formData.phone)) {
      setError('Please enter a valid phone number');
      setLoading(false);
      return;
    }

    try {
      await register(
        formData.name, 
        formData.email, 
        formData.password, 
        formData.role, 
        formData.referralId,
        formData.phone,
        profilePic
      );
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getPricing = () => {
    switch (formData.role) {
      case 'entrepreneur':
        return '₹2,360/year';
      case 'investor':
        return '₹11,800 (one-time)';
      case 'admin':
        return 'Free (Admin Access)';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1B2A] text-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-white">Create Your Account</h2>
          <p className="mt-2 text-sm text-[#FFD700]">Join India's innovation ecosystem</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-[#1B263B] border border-[#FFD700]/20 text-[#FFD700] px-4 py-3 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            {/* Profile Picture Upload */}
            <div>
              <label className="block text-sm font-medium text-[#0D1B2A] mb-2">
                Profile Picture (Optional)
              </label>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  {profilePicPreview ? (
                    <>
                      <img
                        src={profilePicPreview}
                        alt="Profile preview"
                        className="w-16 h-16 rounded-full object-cover border-2 border-[#FFD700]"
                      />
                      <button
                        type="button"
                        onClick={removeProfilePic}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gray-200 border-2 border-dashed border-gray-300 flex items-center justify-center">
                      <Upload className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePicChange}
                    className="hidden"
                    id="profilePic"
                  />
                  <label
                    htmlFor="profilePic"
                    className="cursor-pointer bg-[#0D1B2A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#1B263B] transition-colors"
                  >
                    Upload Photo
                  </label>
                  <p className="text-xs text-gray-500 mt-1">JPEG, PNG, JPG, GIF (max 5MB)</p>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                I am a
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
              >
                <option value="entrepreneur">Entrepreneur</option>
                <option value="investor">Investor</option>
                <option value="admin">Admin (Restricted)</option>
              </select>
              <div className="mt-2 p-3 bg-[#1B263B] rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-[#FFD700]" />
                  <span className="text-sm font-medium text-[#FFD700]">
                    {formData.role === 'admin' ? 'Admin Access' : formData.role === 'entrepreneur' ? 'Entrepreneur Plan' : 'Investor Plan'}: {getPricing()}
                  </span>
                </div>
              </div>
            </div>

            {formData.role === 'admin' && (
              <div>
                <label htmlFor="adminCode" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                  Admin Code
                </label>
                <input
                  id="adminCode"
                  name="adminCode"
                  type="text"
                  value={formData.adminCode}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
                  placeholder="Enter admin code"
                />
              </div>
            )}

            <div>
              <label htmlFor="referralId" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Referral ID (Optional)
              </label>
              <input
                id="referralId"
                name="referralId"
                type="text"
                value={formData.referralId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
                placeholder="Enter referral ID (e.g., EMP101 or BA101)"
              />
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Full Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Email Address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Phone Number 
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Password *
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-3 py-2 pr-10 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-[#0D1B2A]" />
                  ) : (
                    <Eye className="h-5 w-5 text-[#0D1B2A]" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Confirm Password *
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700] focus:border-transparent text-[#0D1B2A] bg-gray-50"
                placeholder="Confirm your password"
              />
            </div>

            <div className="flex items-center">
              <input
                id="terms"
                type="checkbox"
                checked={termsAccepted}
                onChange={() => setTermsAccepted(!termsAccepted)}
                className="h-4 w-4 text-[#FFD700] border-gray-200 rounded focus:ring-[#FFD700]"
              />
              <label htmlFor="terms" className="ml-2 text-sm text-[#0D1B2A]">
                I agree to the{' '}
                <button
                  type="button"
                  className="text-[#FFD700] hover:text-[#FFE066] font-medium"
                  onClick={() => setShowTerms(!showTerms)}
                >
                  Terms and Conditions
                </button>
              </label>
            </div>

            {showTerms && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-left text-sm text-[#0D1B2A] max-h-96 overflow-y-auto">
                <h3 className="text-lg font-semibold mb-4">Entrepreneur Platform Subscription Agreement</h3>
                {/* Terms content */}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !termsAccepted}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-[#0D1B2A] hover:bg-[#1B263B] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFD700] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>

            <div className="text-center">
              <span className="text-sm text-[#0D1B2A]">
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-[#FFD700] hover:text-[#FFE066]">
                  Sign in
                </Link>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;