import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Save, Edit, X, Linkedin, Twitter, Briefcase, Upload, AlertCircle } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'entrepreneur' | 'investor' | 'admin' | 'employee' | 'brand_ambassador';
  phone?: string;
  profilePic?: string;
  customId?: string;
  status: 'active' | 'pending' | 'suspended';
  subscription: 'Active' | 'Pending Payment' | 'Suspended';
  joinDate: string;
  socials?: { linkedin?: string; twitter?: string };
  interests?: string[];
  investments?: { name: string; year: number; description: string }[];
}

const Profile: React.FC = () => {
  const { user: authUser, token, isAuthenticated, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string>('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Set profile data from auth context
    if (authUser) {
      setProfile(authUser as User);
      setFormData(authUser);
      if (authUser.profilePic) {
        setProfilePicPreview(authUser.profilePic);
      }
    }
  }, [isAuthenticated, authUser, navigate]);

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
    setProfilePicPreview(profile?.profilePic || '');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      const updatedUser = await updateProfile(formData, profilePic);
      setProfile(updatedUser);
      setSuccess('Profile updated successfully');
      setIsEditing(false);
      setProfilePic(null); // Reset profile pic after successful upload
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData(profile);
    setProfilePic(null);
    setProfilePicPreview(profile?.profilePic || '');
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
          <div className="relative">
            <img
              src={profilePicPreview || profile.profilePic || 'https://via.placeholder.com/120'}
              alt="Profile"
              className="w-28 h-28 rounded-full object-cover border"
            />
            {isEditing && (
              <div className="absolute bottom-0 right-0">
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
                  className="cursor-pointer bg-blue-600 text-white p-2 rounded-full text-sm hover:bg-blue-700 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                </label>
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{profile.name}</h2>
            <p className="text-gray-600">{profile.email}</p>
            {profile.phone && <p className="text-gray-600">{profile.phone}</p>}
            {profile.customId && <p className="text-sm text-gray-500">ID: {profile.customId}</p>}
            <p className="text-sm text-gray-500">Joined: {new Date(profile.joinDate).toLocaleDateString()}</p>
          </div>
        </div>

        {success && (
          <div className="p-3 bg-green-100 text-green-800 rounded-lg flex items-center">
            <CheckCircle className="w-5 h-5 mr-2" />
            {success}
          </div>
        )}
        {error && (
          <div className="p-3 bg-red-100 text-red-800 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}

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

          <div>
            <label className="block text-sm font-medium text-gray-700">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone || ''}
              onChange={handleInputChange}
              disabled={!isEditing}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              placeholder="Enter your phone number"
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
              placeholder="https://linkedin.com/in/yourprofile"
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
              placeholder="https://twitter.com/yourprofile"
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
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <Save className="w-4 h-4 mr-1" /> Save
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 flex items-center"
                >
                  <X className="w-4 h-4 mr-1" /> Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Edit className="w-4 h-4 mr-1" /> Edit Profile
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;