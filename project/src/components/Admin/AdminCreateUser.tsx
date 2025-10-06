import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";
import { ArrowLeft, UserPlus } from "lucide-react";
import { motion } from "framer-motion";

const AdminCreateUser: React.FC = () => {
  const { token, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "entrepreneur",
    phone: "",
    collegeName: "",
    referredBy: "",
    customId: "", // Added customId field
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  // Redirect non-admins to login
  if (!isAuthenticated || user?.role !== "admin") {
    navigate("/login");
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    setError("");
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "Name is required";
    if (!formData.email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return "Invalid email format";
    if (!formData.password.trim()) return "Password is required";
    if (formData.password.length < 6) return "Password must be at least 6 characters";
    if ((formData.role === "employee" || formData.role === "brand_ambassador") && !formData.collegeName.trim()) {
      return "College name is required for employees and brand ambassadors";
    }
    if ((formData.role === "employee" || formData.role === "brand_ambassador") && !formData.customId.trim()) {
      return "Custom ID is required for employees and brand ambassadors";
    }
    if ((formData.role === "employee" || formData.role === "brand_ambassador") && 
        !/^[a-zA-Z0-9_-]{3,20}$/.test(formData.customId)) {
      return "Custom ID must be 3-20 characters long and contain only letters, numbers, underscores, or hyphens";
    }
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "https://rdidealbridge.com/api/create-user",
        formData,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true,
        }
      );
      setSuccess(`User ${response.data.user.name} created successfully with ID: ${response.data.user.customId || response.data.user.email}`);
      setFormData({ 
        name: "", 
        email: "", 
        password: "", 
        role: "entrepreneur", 
        phone: "",
        collegeName: "",
        referredBy: "",
        customId: ""
      });
    } catch (err: any) {
      console.error("Create user error:", err);
      setError(err.response?.data?.message || "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-serif font-bold text-gray-900">Create User</h2>
          <Link to="/admin-dashboard" className="flex items-center text-green-600 hover:text-green-700">
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back to Dashboard
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                name="name"
                id="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                name="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                Role
              </label>
              <select
                name="role"
                id="role"
                value={formData.role}
                onChange={handleChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
              >
                <option value="entrepreneur">Entrepreneur</option>
                <option value="investor">Investor</option>
                <option value="admin">Admin</option>
                <option value="employee">Employee</option>
                <option value="brand_ambassador">Brand Ambassador</option>
              </select>
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                name="phone"
                id="phone"
                value={formData.phone}
                onChange={handleChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
            {(formData.role === "employee" || formData.role === "brand_ambassador") && (
              <>
                <div>
                  <label htmlFor="collegeName" className="block text-sm font-medium text-gray-700">
                    College Name
                  </label>
                  <input
                    type="text"
                    name="collegeName"
                    id="collegeName"
                    value={formData.collegeName}
                    onChange={handleChange}
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="customId" className="block text-sm font-medium text-gray-700">
                    Custom ID
                  </label>
                  <input
                    type="text"
                    name="customId"
                    id="customId"
                    value={formData.customId}
                    onChange={handleChange}
                    required
                    placeholder="e.g., EMP_JOHNDOE123"
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    3-20 characters, letters, numbers, underscores, or hyphens only
                  </p>
                </div>
              </>
            )}
            <div>
              <label htmlFor="referredBy" className="block text-sm font-medium text-gray-700">
                Referred By (Optional)
              </label>
              <input
                type="text"
                name="referredBy"
                id="referredBy"
                value={formData.referredBy}
                onChange={handleChange}
                placeholder="Enter referrer's custom ID or email"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
            {error && (
              <p className="text-red-600 text-sm">{error}</p>
            )}
            {success && (
              <p className="text-green-600 text-sm">{success}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-green-400 transition"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              {loading ? "Creating..." : "Create User"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminCreateUser;