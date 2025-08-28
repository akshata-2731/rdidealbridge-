import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Save, Edit, X, Linkedin, Twitter, Briefcase } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'entrepreneur' | 'investor' | 'admin';
  status: 'active' | 'pending' | 'suspended';
  subscription: 'Active' | 'Pending Payment' | 'Suspended';
  joinDate: string;
  profilePicture?: string;
  socials?: { linkedin?: string; twitter?: string };
  interests?: string[];
  investments?: { name: string; year: number; description: string }[];
}

const Profile: React.FC = () => {
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/user', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data.user);
        setFormData(res.data.user);
      } catch (err: any) {
        console.error('Error fetching profile:', err);
        setError('Failed to load profile');
      }
    };

    fetchProfile();
  }, [isAuthenticated, token, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await axios.put(
        'http://localhost:5000/api/user',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfile(res.data.user);
      setSuccess('Profile updated successfully');
      setIsEditing(false);
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    }
  };

  if (!profile) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>

      <div className="bg-white p-6 rounded-lg shadow space-y-6">
        {/* Profile header */}
        <div className="flex items-center space-x-6">
          <img
            src={profile.profilePicture || 'https://via.placeholder.com/120'}
            alt="Profile"
            className="w-28 h-28 rounded-full object-cover border"
          />
          <div>
            <h2 className="text-2xl font-bold">{profile.name}</h2>
            <p className="text-gray-600">{profile.email}</p>
            <p className="text-sm text-gray-500">Joined: {new Date(profile.joinDate).toLocaleDateString()}</p>
          </div>
        </div>

        {success && <div className="p-3 bg-green-100 text-green-800 rounded-lg">{success}</div>}
        {error && <div className="p-3 bg-red-100 text-red-800 rounded-lg">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Editable fields */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={handleInputChange}
              disabled={!isEditing}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email || ''}
              onChange={handleInputChange}
              disabled={!isEditing}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          {/* Socials */}
          <div>
            <label className="block text-sm font-medium text-gray-700">LinkedIn</label>
            <input
              type="url"
              name="linkedin"
              value={formData.socials?.linkedin || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socials: { ...formData.socials, linkedin: e.target.value },
                })
              }
              disabled={!isEditing}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Twitter</label>
            <input
              type="url"
              name="twitter"
              value={formData.socials?.twitter || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socials: { ...formData.socials, twitter: e.target.value },
                })
              }
              disabled={!isEditing}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          {/* Interests */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Interested Startups</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {profile.interests?.length ? (
                profile.interests.map((i, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                    {i}
                  </span>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No interests added</p>
              )}
            </div>
          </div>

          {/* Investments */}
          {profile.role === 'investor' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <Briefcase className="w-5 h-5 mr-2" /> Previous Investments
              </h3>
              <div className="space-y-3 mt-2">
                {profile.investments?.length ? (
                  profile.investments.map((inv, idx) => (
                    <div key={idx} className="p-3 border rounded-lg">
                      <p className="font-semibold">{inv.name} ({inv.year})</p>
                      <p className="text-sm text-gray-600">{inv.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No investments added</p>
                )}
              </div>
            </div>
          )}

          {/* Edit/Save buttons */}
          <div className="flex space-x-2">
            {isEditing ? (
              <>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Save className="w-4 h-4 inline mr-1" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData(profile);
                    setError('');
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
                >
                  <X className="w-4 h-4 inline mr-1" /> Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Edit className="w-4 h-4 inline mr-1" /> Edit Profile
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
