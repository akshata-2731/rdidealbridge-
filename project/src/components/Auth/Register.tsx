import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, AlertCircle, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'entrepreneur' as 'entrepreneur' | 'investor' | 'admin',
    adminCode: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const { register, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate('/payment');
    }
  }, [user, isAuthenticated, navigate]);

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

    try {
      await register(formData.name, formData.email, formData.password, formData.role);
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
        return '₹2,000/year';
      case 'investor':
        return '₹5,000 (one-time)';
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
          <p className="mt-2 text-sm text-[#FFD700]">Join India’s innovation ecosystem</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-[#1B263B] border border-[#FFD700]/20 text-[#FFD700] px-4 py-3 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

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
                {/* <option value="admin">Admin (Restricted)</option> */}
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
              <label htmlFor="name" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Full Name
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
                Email Address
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
              <label htmlFor="password" className="block text-sm font-medium text-[#0D1B2A] mb-1">
                Password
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
                Confirm Password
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

            {/* Terms and Conditions Checkbox */}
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

            {/* Collapsible Terms and Conditions Section */}
            {showTerms && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-left text-sm text-[#0D1B2A] max-h-96 overflow-y-auto">
                <h3 className="text-lg font-semibold mb-4">Entrepreneur Platform Subscription Agreement</h3>
                <p className="mb-4">
                  This Agreement is entered into on this ___ day of ___, 20__, by and between:
                </p>
                <p className="mb-4">
                  <strong>RD IDEAL BRIDGE PRIVATE LIMITED</strong>, a company registered under the Companies Act, 2013, having its registered office at [Registered Address], hereinafter referred to as the "Company" (which expression shall, unless repugnant to the context, include its successors, assigns, and affiliates), and
                </p>
                <p className="mb-4">
                  <strong>Mr./Ms. ______</strong>, residing at ________, holding Aadhar/PAN No. _____, hereinafter referred to as the "Entrepreneur".
                </p>
                <h4 className="font-semibold mb-2">1. Purpose</h4>
                <p className="mb-4">
                  The Company owns and operates the startup-investor platform www.rdidealbridge.com that allows Entrepreneurs to showcase their ideas/projects to potential investors. This agreement formalizes the Entrepreneur’s subscription and use of the platform.
                </p>
                <h4 className="font-semibold mb-2">2. Subscription Fees</h4>
                <p className="mb-4">
                  The Entrepreneur agrees to pay a non-refundable subscription fee of INR ____ (₹__), valid for a period of ___ months. This fee enables the Entrepreneur to:
                  <ul className="list-disc pl-5 mt-2">
                    <li>List one or more business ideas/projects on the platform</li>
                    <li>Access investor interest, queries, and support tools</li>
                    <li>Receive potential visibility for funding, mentorship, or acquisition</li>
                  </ul>
                </p>
                <h4 className="font-semibold mb-2">3. No Guarantee Clause</h4>
                <p className="mb-4">
                  The Entrepreneur understands and agrees that:
                  <ul className="list-disc pl-5 mt-2">
                    <li>This is not a loan or funding guarantee.</li>
                    <li>The platform only facilitates the connection between entrepreneurs and potential investors.</li>
                    <li>The Company is not liable for investor decisions, funding outcomes, or business success/failure.</li>
                  </ul>
                </p>
                <h4 className="font-semibold mb-2">4. Entrepreneur's Representations</h4>
                <p className="mb-4">
                  The Entrepreneur affirms:
                  <ul className="list-disc pl-5 mt-2">
                    <li>All information provided is true and verifiable.</li>
                    <li>The idea/project is original or legally held by them.</li>
                    <li>They will not upload any misleading, offensive, or plagiarized content.</li>
                  </ul>
                  Any false declaration or attempt to defraud will be subject to legal action under:
                  <ul className="list-disc pl-5 mt-2">
                    <li>IPC Section 415 & 420 (Cheating and dishonestly inducing delivery of property)</li>
                    <li>IPC Section 468 (Forgery for the purpose of cheating)</li>
                    <li>Information Technology Act, 2000 – Section 66D (Punishment for cheating by personation by using computer resources)</li>
                  </ul>
                </p>
                <h4 className="font-semibold mb-2">5. Platform Usage & Intellectual Property</h4>
                <p className="mb-4">
                  The Entrepreneur retains rights to their project/idea but grants the Company a limited license to showcase it to investors. Any data posted on the platform shall not be copied or misused by other users. The Entrepreneur must comply with platform policies and terms of service.
                </p>
                <h4 className="font-semibold mb-2">6. Confidentiality</h4>
                <p className="mb-4">
                  Both parties agree to maintain confidentiality of sensitive business and financial information shared through the platform.
                </p>
                <h4 className="font-semibold mb-2">7. Termination</h4>
                <p className="mb-4">
                  The Company reserves the right to terminate access without refund if:
                  <ul className="list-disc pl-5 mt-2">
                    <li>Misuse or fraud is detected</li>
                    <li>The Entrepreneur violates any clause of this agreement or platform policies</li>
                  </ul>
                </p>
                <h4 className="font-semibold mb-2">8. Indemnification</h4>
                <p className="mb-4">
                  The Entrepreneur agrees to indemnify and hold harmless the Company, its directors, employees, and affiliates from any third-party claims, damages, or liabilities arising out of their conduct or content posted.
                </p>
                <h4 className="font-semibold mb-2">9. Jurisdiction & Dispute Resolution</h4>
                <p className="mb-4">
                  All disputes shall be resolved in accordance with Indian laws. Jurisdiction: Hyderabad Courts
                </p>
                <h4 className="font-semibold mb-2">10. Miscellaneous</h4>
                <p className="mb-4">
                  This agreement supersedes all previous communications. Amendments must be in writing and signed by both parties.
                </p>
                <p className="mb-4">
                  <strong>IN WITNESS WHEREOF</strong>, the parties have executed this Agreement as of the date first written above.
                </p>
                <p className="mb-4">
                  <strong>For RD IDEAL BRIDGE PVT LTD</strong><br />
                  (Signature) ________<br />
                  Name: __________<br />
                  Designation: __________
                </p>
                <p className="mb-4">
                  <strong>Entrepreneur</strong><br />
                  (Signature) ________<br />
                  Name: __________
                </p>
                <h4 className="font-semibold mb-2">Supporting Documents (To be Collected)</h4>
                <p>
                  <ul className="list-disc pl-5">
                    <li>Aadhar/PAN copy</li>
                    <li>Business Idea Brief/Executive Summary</li>
                    <li>Digital Signature (Optional)</li>
                  </ul>
                </p>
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