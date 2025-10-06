import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  Eye,
  Loader2,
  Layers,
  Clock,
  Users,
  Lock,
  Unlock,
  Trash2,
  Mail,
  PlusCircle,
  UserPlus,
  UserMinus,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  customId?: string;
  referredBy?: { _id: string; name: string; customId?: string; email: string } | null;
  isBlocked: boolean;
  subscriptionActive: boolean;
  investmentMade: boolean;
  createdAt: string;
}

const AdminDashboard = () => {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [draftProjects, setDraftProjects] = useState<any[]>([]);
  const [publishedProjects, setPublishedProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [investorRequests, setInvestorRequests] = useState<any[]>([]);
  const [stats, setStats] = useState({
    draftProjects: 0,
    publishedProjects: 0,
    fundedProjects: 0,
    totalUsers: 0,
    investorRequests: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("drafts");
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [actionType, setActionType] = useState("");
  const [actionTarget, setActionTarget] = useState<string | null>(null);
  const [isDraft, setIsDraft] = useState(true);
  const [roleFilter, setRoleFilter] = useState("all");
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [referralId, setReferralId] = useState("");
  const [referralError, setReferralError] = useState("");

  const CORRECT_PASSWORD = "2552";

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [draftRes, publishedRes, usersRes, statsRes, requestsRes] = await Promise.all([
          axios.get("https://rdidealbridge.com/api/projects/draft", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
          axios.get("https://rdidealbridge.com/api/projects/published", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
          axios.get("https://rdidealbridge.com/api/users", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
          axios.get("https://rdidealbridge.com/api/stats", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
          axios.get("https://rdidealbridge.com/api/investor/requests", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
        ]);

        setDraftProjects(draftRes.data.projects?.filter((p: any) => p) || []);
        setPublishedProjects(publishedRes.data.projects?.filter((p: any) => p) || []);
        setUsers(usersRes.data.users?.filter((u: any) => u && u.email) || []);
        setInvestorRequests(requestsRes.data.requests?.filter((r: any) => r) || []);
        setStats({
          ...statsRes.data,
          investorRequests: requestsRes.data.requests?.length || 0,
        });
      } catch (err: any) {
        console.error("Fetch data error:", err);
        setError(err.response?.data?.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [user, token, isAuthenticated, navigate]);

  const handlePublish = async (projectId: string) => {
    setLoading(true);
    try {
      await axios.put(
        `https://rdidealbridge.com/api/projects/${projectId}/publish`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      setDraftProjects((prev) => prev.filter((p) => p._id !== projectId));
      const publishedRes = await axios.get("https://rdidealbridge.com/api/projects/published", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setPublishedProjects(publishedRes.data.projects?.filter((p: any) => p) || []);
      const statsRes = await axios.get("https://rdidealbridge.com/api/stats", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setStats({ ...statsRes.data, investorRequests: stats.investorRequests });
    } catch (err: any) {
      console.error("Publish project error:", err);
      setError(err.response?.data?.message || "Failed to publish project");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId: string, isDraft = true) => {
    setActionType("deleteProject");
    setActionTarget(projectId);
    setIsDraft(isDraft);
    setShowPasswordPrompt(true);
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    setLoading(true);
    try {
      await axios.put(
        `https://rdidealbridge.com/api/users/${userId}/role`,
        { role: newRole },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      setUsers((prev) =>
        prev.map((user) => (user._id === userId ? { ...user, role: newRole } : user))
      );
    } catch (err: any) {
      console.error("Update user role error:", err);
      setError(err.response?.data?.message || "Failed to update user role");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (userId: string, isBlocked: boolean) => {
    setActionType("toggleBlock");
    setActionTarget(userId);
    setIsDraft(isBlocked);
    setShowPasswordPrompt(true);
  };

  const handleDeleteUser = async (userId: string) => {
    setActionType("deleteUser");
    setActionTarget(userId);
    setShowPasswordPrompt(true);
  };

  const handleUpdateInvestorRequest = async (requestId: string, status: string) => {
    setActionType("updateInvestorRequest");
    setActionTarget(requestId);
    setIsDraft(status === 'approved');
    setShowPasswordPrompt(true);
  };

  const handleAddReferral = (user: User) => {
    setSelectedUser(user);
    setReferralId(user.referredBy?.customId || "");
    setShowReferralModal(true);
    setReferralError("");
  };

  const handleUpdateReferral = async () => {
    if (!referralId.trim()) {
      setReferralError("Referral ID cannot be empty");
      return;
    }
    if (!/^[a-zA-Z0-9-]+$/.test(referralId)) {
      setReferralError("Referral ID can only contain letters, numbers, and hyphens");
      return;
    }

    if (!selectedUser) {
      setReferralError("No user selected");
      return;
    }

    setLoading(true);
    try {
      const referrerResponse = await axios.get(
        `https://rdidealbridge.com/api/users/find-by-custom-id/${referralId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      const referrer: User = referrerResponse.data.user;

      if (!["employee", "brand_ambassador"].includes(referrer.role)) {
        setReferralError("Referrer must be an employee or brand ambassador");
        return;
      }

      await axios.put(
        `https://rdidealbridge.com/api/users/${selectedUser._id}/referral`,
        { referredBy: referrer._id },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      setUsers((prev) =>
        prev.map((u) =>
          u._id === selectedUser._id
            ? { ...u, referredBy: { _id: referrer._id, name: referrer.name, customId: referrer.customId, email: referrer.email } }
            : u
        )
      );

      setShowReferralModal(false);
      setReferralId("");
      setReferralError("");
      setSelectedUser(null);
    } catch (err: any) {
      console.error("Update referral error:", err);
      if (err.response?.status === 404) {
        setReferralError("No user found with this ID");
      } else if (err.response?.status === 400) {
        setReferralError(err.response.data.message || "Invalid referral data");
      } else {
        setReferralError("Failed to update referral. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveReferral = async (userId: string) => {
    setLoading(true);
    try {
      await axios.put(
        `https://rdidealbridge.com/api/users/${userId}/referral`,
        { referredBy: null },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, referredBy: null } : u
        )
      );
    } catch (err: any) {
      console.error("Remove referral error:", err);
      setError(err.response?.data?.message || "Failed to remove referral");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (passwordInput !== CORRECT_PASSWORD) {
      setPasswordError("Incorrect password. Please try again.");
      return;
    }

    setLoading(true);
    setPasswordError("");
    try {
      if (actionType === "deleteProject" && actionTarget) {
        await axios.delete(`https://rdidealbridge.com/api/projects/${actionTarget}`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        if (isDraft) {
          setDraftProjects((prev) => prev.filter((p) => p._id !== actionTarget));
        } else {
          setPublishedProjects((prev) => prev.filter((p) => p._id !== actionTarget));
        }
      } else if (actionType === "toggleBlock" && actionTarget) {
        await axios.put(
          `https://rdidealbridge.com/api/users/${actionTarget}/block`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );
        setUsers((prev) =>
          prev.map((user) =>
            user._id === actionTarget ? { ...user, isBlocked: !isDraft } : user
          )
        );
      } else if (actionType === "deleteUser" && actionTarget) {
        await axios.delete(`https://rdidealbridge.com/api/users/${actionTarget}`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setUsers((prev) => prev.filter((u) => u._id !== actionTarget));
      } else if (actionType === "updateInvestorRequest" && actionTarget) {
        await axios.put(
          `https://rdidealbridge.com/api/investor/requests/${actionTarget}`,
          { status: isDraft ? 'approved' : 'rejected' },
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );
        setInvestorRequests((prev) =>
          prev.map((req) =>
            req._id === actionTarget ? { ...req, status: isDraft ? 'approved' : 'rejected' } : req
          )
        );
      }
      const statsRes = await axios.get("https://rdidealbridge.com/api/stats", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setStats({ ...statsRes.data, investorRequests: investorRequests.length });
      setShowPasswordPrompt(false);
      setPasswordInput("");
    } catch (err: any) {
      console.error(`${actionType} error:`, err);
      setError(err.response?.data?.message || `Failed to ${actionType}`);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (projectId: string) => {
    navigate(`/project/${projectId}`);
  };

  const filteredDraftProjects = draftProjects.filter((p) =>
    p.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPublishedProjects = publishedProjects.filter((p) =>
    p.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = users.filter((u) =>
    (roleFilter === "all" || u.role === roleFilter) &&
    ((u.name ? u.name.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
     (u.email ? u.email.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
     (u.customId ? u.customId.toLowerCase().includes(searchTerm.toLowerCase()) : false))
  );

  const filteredEmployees = users.filter((u) =>
    u.role === "employee" &&
    ((u.name ? u.name.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
     (u.email ? u.email.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
     (u.customId ? u.customId.toLowerCase().includes(searchTerm.toLowerCase()) : false))
  );

  const filteredInvestorRequests = investorRequests.filter((r) =>
    (r.project?.title ? r.project.title.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
    (r.investor?.name ? r.investor.name.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
    (r.investor?.email ? r.investor.email.toLowerCase().includes(searchTerm.toLowerCase()) : false)
  );

  return (
<div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-300 pb-4">
          <h2 className="text-4xl font-serif font-bold text-gray-900">
            Admin Dashboard
          </h2>
          <div className="flex items-center space-x-4">
            <Link
              to="/admin-create-user"
              className="flex items-center text-green-600 hover:text-green-700"
            >
              <PlusCircle className="h-5 w-5 mr-1" />
              Create User
            </Link>
            <Link
              to="/admin-create-project"
              className="flex items-center text-green-600 hover:text-green-700"
            >
              <PlusCircle className="h-5 w-5 mr-1" />
              Create Project
            </Link>
            <Link
              to="/"
              className="flex items-center text-green-600 hover:text-green-700"
            >
              <ArrowLeft className="h-5 w-5 mr-1" />
              Back to Home
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex items-center"
          >
            <Clock className="w-10 h-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Draft Projects</p>
              <p className="text-2xl font-bold text-gray-900">{stats.draftProjects}</p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex items-center"
          >
            <Layers className="w-10 h-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Published Projects</p>
              <p className="text-2xl font-bold text-gray-900">{stats.publishedProjects}</p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex items-center"
          >
            <CheckCircle className="w-10 h-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Funded Projects</p>
              <p className="text-2xl font-bold text-gray-900">{stats.fundedProjects}</p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex items-center"
          >
            <Users className="w-10 h-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex items-center"
          >
            <Mail className="w-10 h-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Investor Requests</p>
              <p className="text-2xl font-bold text-gray-900">{stats.investorRequests}</p>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 border-b border-gray-300">
          <button
            onClick={() => setActiveTab("drafts")}
            className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${
              activeTab === "drafts"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Draft Projects
          </button>
          <button
            onClick={() => setActiveTab("published")}
            className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${
              activeTab === "published"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Published Projects
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${
              activeTab === "users"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab("employees")}
            className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${
              activeTab === "employees"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Employees
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${
              activeTab === "requests"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Investor Requests
          </button>
        </div>

        {/* Search Bar and Role Filter */}
        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
          <div className="flex flex-col sm:flex-row sm:space-x-4">
            <input
              type="text"
              placeholder={
                activeTab === "users" || activeTab === "employees"
                  ? "Search users by name, email, or ID..."
                  : activeTab === "requests"
                  ? "Search investor requests..."
                  : "Search projects..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
            {activeTab === "users" && (
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="mt-2 sm:mt-0 sm:w-48 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:outline-none"
              >
                <option value="all">All Roles</option>
                <option value="entrepreneur">Entrepreneur</option>
                <option value="investor">Investor</option>
                <option value="employee">Employee</option>
                <option value="brand_ambassador">Brand Ambassador</option>
                <option value="admin">Admin</option>
              </select>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-600 text-center bg-red-50 py-3 rounded-lg border border-red-200"
          >
            {error}
          </motion.div>
        )}

        {/* Loader */}
        {loading && (
          <div className="flex justify-center items-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-green-600" />
          </div>
        )}

        {/* Password Prompt Modal */}
        <AnimatePresence>
          {showPasswordPrompt && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-white rounded-lg p-6 max-w-sm w-full shadow-lg border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Enter Admin Password
                </h3>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none mb-4"
                />
                {passwordError && (
                  <p className="text-red-600 text-sm mb-4">{passwordError}</p>
                )}
                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => {
                      setShowPasswordPrompt(false);
                      setPasswordInput("");
                      setPasswordError("");
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasswordSubmit}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700"
                  >
                    Confirm
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Referral Modal */}
        <AnimatePresence>
          {showReferralModal && selectedUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-white rounded-lg p-6 max-w-md w-full shadow-lg border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Add/Edit Referral for {selectedUser.name}
                </h3>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Referral ID (Employee or Brand Ambassador ID)
                  </label>
                  <input
                    type="text"
                    value={referralId}
                    onChange={(e) => setReferralId(e.target.value)}
                    placeholder="Enter EMP or BA ID"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                  {referralError && (
                    <p className="text-red-600 text-sm mt-1">{referralError}</p>
                  )}
                </div>
                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => {
                      setShowReferralModal(false);
                      setReferralId("");
                      setReferralError("");
                      setSelectedUser(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateReferral}
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-green-400"
                  >
                    {loading ? "Updating..." : "Update Referral"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Draft Projects List */}
        {activeTab === "drafts" && filteredDraftProjects.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">No draft projects available.</p>
        ) : activeTab === "drafts" ? (
          <div className="grid gap-6">
            {filteredDraftProjects.map((project) => (
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{project.title || "Untitled"}</h3>
                  <p className="text-gray-600 mt-1">{project.shortDescription || "No description"}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Created by:{" "}
                    <span className="font-medium text-gray-800">
                      {project.creator?.name || "Unknown"}
                    </span>{" "}
                    ({project.creator?.email || "No email"})
                  </p>
                  <p className="text-sm text-gray-500">Industry: {project.industry || "N/A"}</p>
                </div>
                <div className="flex flex-col space-y-3">
                  <button
                    onClick={() => handleViewDetails(project._id)}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition"
                  >
                    <Eye className="h-5 w-5 mr-1" />
                    View
                  </button>
                  <button
                    onClick={() => handlePublish(project._id)}
                    disabled={loading}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-green-400 transition"
                  >
                    <CheckCircle className="h-5 w-5 mr-1" />
                    {loading ? "Publishing..." : "Publish"}
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project._id, true)}
                    disabled={loading}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
                  >
                    <Trash2 className="h-5 w-5 mr-1" />
                    {loading ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : null}

        {/* Published Projects List */}
        {activeTab === "published" && filteredPublishedProjects.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">No published projects available.</p>
        ) : activeTab === "published" ? (
          <div className="grid gap-6">
            {filteredPublishedProjects.map((project) => (
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{project.title || "Untitled"}</h3>
                  <p className="text-gray-600 mt-1">{project.shortDescription || "No description"}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Created by:{" "}
                    <span className="font-medium text-gray-800">
                      {project.creator?.name || "Unknown"}
                    </span>{" "}
                    ({project.creator?.email || "No email"})
                  </p>
                  <p className="text-sm text-gray-500">Industry: {project.industry || "N/A"}</p>
                </div>
                <div className="flex flex-col space-y-3">
                  <button
                    onClick={() => handleViewDetails(project._id)}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition"
                  >
                    <Eye className="h-5 w-5 mr-1" />
                    View
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project._id, false)}
                    disabled={loading}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
                  >
                    <Trash2 className="h-5 w-5 mr-1" />
                    {loading ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : null}

        {/* Users List */}
        {activeTab === "users" && filteredUsers.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">No users found.</p>
        ) : activeTab === "users" ? (
          <div className="grid gap-6">
            {filteredUsers.map((user) => (
              <motion.div
                key={user._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-6"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {user.name || "No name"}
                    </h3>
                    <p className="text-gray-600 mt-1">{user.email || "No email"}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Role: <span className="font-medium text-gray-800">{user.role || "Unknown"}</span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Custom ID: <span className="font-medium text-gray-800">{user.customId || "N/A"}</span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Referred By: <span className="font-medium text-gray-800">
                        {user.referredBy 
                          ? `${user.referredBy.name} (${user.referredBy.customId || user.referredBy.email})` 
                          : "None"}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Status: <span className="font-medium text-gray-800">
                        {user.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      Subscription Active: {user.subscriptionActive ? "Yes" : "No"}
                    </p>
                    <p className="text-sm text-gray-500">
                      Investment Made: {user.investmentMade ? "Yes" : "No"}
                    </p>
                    <p className="text-sm text-gray-500">
                      Joined: {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Unknown"}
                    </p>
                  </div>
                  <div className="flex flex-col space-y-3 ml-4">
                    <select
                      value={user.role || "entrepreneur"}
                      onChange={(e) => handleUpdateRole(user._id, e.target.value)}
                      className="px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:outline-none"
                      disabled={loading}
                    >
                      <option value="entrepreneur">Entrepreneur</option>
                      <option value="investor">Investor</option>
                      <option value="admin">Admin</option>
                      <option value="employee">Employee</option>
                      <option value="brand_ambassador">Brand Ambassador</option>
                    </select>
                    <button
                      onClick={() => handleToggleBlock(user._id, user.isBlocked)}
                      disabled={loading}
                      className={`flex items-center justify-center px-4 py-2 text-sm font-medium text-white rounded-lg transition ${
                        user.isBlocked
                          ? "bg-green-600 hover:bg-green-700 disabled:bg-green-400"
                          : "bg-red-600 hover:bg-red-700 disabled:bg-red-400"
                      }`}
                    >
                      {user.isBlocked ? (
                        <>
                          <Unlock className="h-5 w-5 mr-1" />
                          {loading ? "Unblocking..." : "Unblock"}
                        </>
                      ) : (
                        <>
                          <Lock className="h-5 w-5 mr-1" />
                          {loading ? "Blocking..." : "Block"}
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleAddReferral(user)}
                      className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                    >
                      <UserPlus className="h-5 w-5 mr-1" />
                      {user.referredBy ? "Edit Referral" : "Add Referral"}
                    </button>
                    {user.referredBy && (
                      <button
                        onClick={() => handleRemoveReferral(user._id)}
                        disabled={loading}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
                      >
                        <UserMinus className="h-5 w-5 mr-1" />
                        Remove Referral
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteUser(user._id)}
                      disabled={loading}
                      className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
                    >
                      <Trash2 className="h-5 w-5 mr-1" />
                      {loading ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : null}

        {/* Employees List */}
        {activeTab === "employees" && filteredEmployees.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">No employees found.</p>
        ) : activeTab === "employees" ? (
          <div className="grid gap-6">
            {filteredEmployees.map((user) => (
              <motion.div
                key={user._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {user.name || "No name"}
                  </h3>
                  <p className="text-gray-600 mt-1">{user.email || "No email"}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Role: <span className="font-medium text-gray-800">{user.role || "Unknown"}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Custom ID: <span className="font-medium text-gray-800">{user.customId || "N/A"}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Referred By: <span className="font-medium text-gray-800">
                      {user.referredBy ? `${user.referredBy.name} (${user.referredBy.customId || user.referredBy.email})` : "None"}
                    </span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Status: <span className="font-medium text-gray-800">
                      {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Joined: {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Unknown"}
                  </p>
                </div>
                <div className="flex flex-col space-y-3">
                  <select
                    value={user.role || "employee"}
                    onChange={(e) => handleUpdateRole(user._id, e.target.value)}
                    className="px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:outline-none"
                    disabled={loading}
                  >
                    <option value="entrepreneur">Entrepreneur</option>
                    <option value="investor">Investor</option>
                    <option value="admin">Admin</option>
                    <option value="employee">Employee</option>
                    <option value="brand_ambassador">Brand Ambassador</option>
                  </select>
                  <button
                    onClick={() => handleToggleBlock(user._id, user.isBlocked)}
                    disabled={loading}
                    className={`flex items-center justify-center px-4 py-2 text-sm font-medium text-white rounded-lg transition ${
                      user.isBlocked
                        ? "bg-green-600 hover:bg-green-700 disabled:bg-green-400"
                        : "bg-red-600 hover:bg-red-700 disabled:bg-red-400"
                    }`}
                  >
                    {user.isBlocked ? (
                      <>
                        <Unlock className="h-5 w-5 mr-1" />
                        {loading ? "Unblocking..." : "Unblock"}
                      </>
                    ) : (
                      <>
                        <Lock className="h-5 w-5 mr-1" />
                        {loading ? "Blocking..." : "Block"}
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user._id)}
                    disabled={loading}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
                  >
                    <Trash2 className="h-5 w-5 mr-1" />
                    {loading ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : null}

        {/* Investor Requests List */}
        {activeTab === "requests" && filteredInvestorRequests.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">No investor requests available.</p>
        ) : activeTab === "requests" ? (
          <div className="grid gap-6">
            {filteredInvestorRequests.map((request) => (
              <motion.div
                key={request._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {request.requestType === 'express-interest' ? 'Express Interest' : 'Schedule Call'} Request
                  </h3>
                  <p className="text-gray-600 mt-1">
                    Project: {request.project?.title || "Unknown"}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Investor: <span className="font-medium text-gray-800">{request.investor?.name || "Unknown"}</span> ({request.investor?.email || "No email"})
                  </p>
                  <p className="text-sm text-gray-500">
                    Message: {request.message || "No message"}
                  </p>
                  <p className="text-sm text-gray-500">
                    Status: <span className="font-medium text-gray-800 capitalize">{request.status}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Created: {new Date(request.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col space-y-3">
                  <button
                    onClick={() => handleViewDetails(request.project._id)}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition"
                  >
                    <Eye className="h-5 w-5 mr-1" />
                    View Project
                  </button>
                  {request.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleUpdateInvestorRequest(request._id, 'approved')}
                        disabled={loading}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-green-400 transition"
                      >
                        <CheckCircle className="h-5 w-5 mr-1" />
                        {loading ? "Approving..." : "Approve"}
                      </button>
                      <button
                        onClick={() => handleUpdateInvestorRequest(request._id, 'rejected')}
                        disabled={loading}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
                      >
                        <Trash2 className="h-5 w-5 mr-1" />
                        {loading ? "Rejecting..." : "Reject"}
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : null}

        <div className="mt-12 text-center text-sm text-gray-500 border-t border-gray-300 pt-4">
          <p>© {new Date().getFullYear()} R&D Ideal Bridge. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;