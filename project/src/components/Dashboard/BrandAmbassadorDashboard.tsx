// frontend/src/components/BrandAmbassadorDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Mail, Users, Copy } from 'lucide-react';
import axios from 'axios';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const BrandAmbassadorDashboard: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [referredUsers, setReferredUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'entrepreneur' | 'investor'>(
    'all',
  );

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated || !token || user?.role !== 'brand_ambassador') {
        setError(
          'You must be logged in as a brand ambassador to view this dashboard',
        );
        setLoading(false);
        return;
      }

      try {
        const referralsResponse = await axios.get(
          `${API_BASE}/my-referrals`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          },
        );
        setReferredUsers(referralsResponse.data.referredUsers);
        setLoading(false);
      } catch (err: any) {
        setError(
          err.response?.data?.message || 'Failed to load dashboard data',
        );
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, token, user]);

  const copyReferralId = () => {
    if (user?.customId) {
      navigator.clipboard.writeText(user.customId);
      alert('Referral ID copied to clipboard!');
    }
  };

  const filteredUsers = referredUsers.filter((refUser) => {
    if (filter === 'all') return true;
    return refUser.role === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{error}</h1>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your referrals as a brand ambassador
          </p>
        </div>

        {/* Referral ID */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Your Referral ID
          </h2>
          <div className="flex items-center justify-between bg-blue-50 p-4 rounded-lg">
            <p className="text-lg font-medium text-blue-600">
              {user?.customId ?? 'No ID'}
            </p>
            <button
              onClick={copyReferralId}
              className="flex items-center text-gray-600 hover:text-gray-800"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Share this ID with entrepreneurs or investors during signup to get
            credit for referrals.
          </p>
        </div>

        {/* Referred Users */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Referred Users
            </h2>

            {/* Filter Controls */}
            <div className="flex space-x-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded-md border text-sm ${
                  filter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('entrepreneur')}
                className={`px-3 py-1 rounded-md border text-sm ${
                  filter === 'entrepreneur'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Entrepreneurs
              </button>
              <button
                onClick={() => setFilter('investor')}
                className={`px-3 py-1 rounded-md border text-sm ${
                  filter === 'investor'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Investors
              </button>
            </div>
          </div>

          <div className="p-6">
            {filteredUsers.length > 0 ? (
              <div className="space-y-4">
                {filteredUsers.map((referredUser, index) => (
                  <div
                    key={index}
                    className="flex items-center bg-gray-50 p-4 rounded-lg"
                  >
                    <Users className="w-5 h-5 text-blue-600 mr-3" />
                    <div>
                      <p className="text-gray-900 font-medium">
                        {referredUser.name} ({referredUser.role})
                      </p>
                      <p className="text-sm text-gray-600">
                        Email: {referredUser.email}
                      </p>
                      <p className="text-sm text-gray-600">
                        Joined:{' '}
                        {new Date(
                          referredUser.createdAt,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No referrals yet
                </h3>
                <p className="text-gray-600 mb-6">
                  Share your referral ID to start tracking referrals
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandAmbassadorDashboard;
