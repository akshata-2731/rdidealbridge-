import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";

const AdminDashboard = () => {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [draftProjects, setDraftProjects] = useState([]);
  const [publishedProjects, setPublishedProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    draftProjects: 0,
    publishedProjects: 0,
    fundedProjects: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("drafts");

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        const [draftRes, publishedRes, usersRes, statsRes] = await Promise.all([
          axios.get("http://localhost:5000/api/projects/draft", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
          axios.get("http://localhost:5000/api/projects/published", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
          axios.get("http://localhost:5000/api/users", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
          axios.get("http://localhost:5000/api/stats", {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }),
        ]);

        setDraftProjects(draftRes.data.projects || []);
        setPublishedProjects(publishedRes.data.projects || []);
        setUsers(usersRes.data.users || []);
        setStats(statsRes.data || {
          draftProjects: 0,
          publishedProjects: 0,
          fundedProjects: 0,
          totalUsers: 0,
        });
      } catch (err) {
        console.error("Fetch data error:", err);
        setError(err.response?.data?.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [user, token, isAuthenticated, navigate]);

  const handlePublish = async (projectId) => {
    setLoading(true);
    try {
      await axios.put(
        `http://localhost:5000/api/projects/${projectId}/publish`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      setDraftProjects((prev) => prev.filter((p) => p._id !== projectId));
      // Refresh published projects
      const publishedRes = await axios.get("http://localhost:5000/api/projects/published", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setPublishedProjects(publishedRes.data.projects || []);
      // Update stats
      const statsRes = await axios.get("http://localhost:5000/api/stats", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setStats(statsRes.data);
    } catch (err) {
      console.error("Publish project error:", err);
      setError(err.response?.data?.message || "Failed to publish project");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId, isDraft = true) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    setLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      if (isDraft) {
        setDraftProjects((prev) => prev.filter((p) => p._id !== projectId));
      } else {
        setPublishedProjects((prev) => prev.filter((p) => p._id !== projectId));
      }
      // Update stats
      const statsRes = await axios.get("http://localhost:5000/api/stats", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setStats(statsRes.data);
    } catch (err) {
      console.error("Delete project error:", err);
      setError(err.response?.data?.message || "Failed to delete project");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    setLoading(true);
    try {
      await axios.put(
        `http://localhost:5000/api/users/${userId}/role`,
        { role: newRole },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId ? { ...user, role: newRole } : user
        )
      );
    } catch (err) {
      console.error("Update user role error:", err);
      setError(err.response?.data?.message || "Failed to update user role");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (userId, isBlocked) => {
    setLoading(true);
    try {
      await axios.put(
        `http://localhost:5000/api/users/${userId}/block`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId ? { ...user, isBlocked: !isBlocked } : user
        )
      );
    } catch (err) {
      console.error("Toggle user block error:", err);
      setError(err.response?.data?.message || "Failed to toggle user block status");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      // Update stats
      const statsRes = await axios.get("http://localhost:5000/api/stats", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      setStats(statsRes.data);
    } catch (err) {
      console.error("Delete user error:", err);
      setError(err.response?.data?.message || "Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (projectId) => {
    navigate(`/projects/${projectId}`);
  };

  const filteredDraftProjects = draftProjects.filter((p) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPublishedProjects = publishedProjects.filter((p) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = users.filter((u) =>
    (u.name ? u.name.toLowerCase().includes(searchTerm.toLowerCase()) : false) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 py-12 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-4xl font-extrabold text-blue-900">
            Admin Dashboard
          </h2>
          <button
            onClick={() => navigate("/")}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back to Home
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab("drafts")}
            className={`px-4 py-2 font-medium rounded-lg ${
              activeTab === "drafts"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            Draft Projects
          </button>
          <button
            onClick={() => setActiveTab("published")}
            className={`px-4 py-2 font-medium rounded-lg ${
              activeTab === "published"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            Published Projects
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 font-medium rounded-lg ${
              activeTab === "users"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            Users
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center">
            <Clock className="w-10 h-10 text-yellow-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Draft Projects</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.draftProjects}
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center">
            <Layers className="w-10 h-10 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Published Projects</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.publishedProjects}
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Funded Projects</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.fundedProjects}
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center">
            <Users className="w-10 h-10 text-purple-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalUsers}
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow flex items-center">
          <input
            type="text"
            placeholder={
              activeTab === "users" ? "Search users..." : "Search projects..."
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="text-red-500 text-center bg-red-50 py-2 rounded-lg">
            {error}
          </div>
        )}

        {/* Loader */}
        {loading && (
          <div className="flex justify-center items-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        {/* Draft Projects List */}
        {activeTab === "drafts" && filteredDraftProjects.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">
            No draft projects available.
          </p>
        ) : activeTab === "drafts" ? (
          <div className="grid gap-6">
            {filteredDraftProjects.map((project) => (
              <div
                key={project._id}
                className="bg-white rounded-xl shadow hover:shadow-xl transition border border-gray-100 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {project.title}
                  </h3>
                  <p className="text-gray-600 mt-1">
                    {project.shortDescription}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Created by:{" "}
                    <span className="font-medium text-gray-800">
                      {project.creator.name}
                    </span>{" "}
                    ({project.creator.email})
                  </p>
                  <p className="text-sm text-gray-500">
                    Industry: {project.industry}
                  </p>
                </div>
                <div className="flex flex-col space-y-3">
                  <button
                    onClick={() => handleViewDetails(project._id)}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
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
              </div>
            ))}
          </div>
        ) : null}

        {/* Published Projects List */}
        {activeTab === "published" && filteredPublishedProjects.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">
            No published projects available.
          </p>
        ) : activeTab === "published" ? (
          <div className="grid gap-6">
            {filteredPublishedProjects.map((project) => (
              <div
                key={project._id}
                className="bg-white rounded-xl shadow hover:shadow-xl transition border border-gray-100 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {project.title}
                  </h3>
                  <p className="text-gray-600 mt-1">
                    {project.shortDescription}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Created by:{" "}
                    <span className="font-medium text-gray-800">
                      {project.creator.name}
                    </span>{" "}
                    ({project.creator.email})
                  </p>
                  <p className="text-sm text-gray-500">
                    Industry: {project.industry}
                  </p>
                </div>
                <div className="flex flex-col space-y-3">
                  <button
                    onClick={() => handleViewDetails(project._id)}
                    className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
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
              </div>
            ))}
          </div>
        ) : null}

        {/* User List */}
        {activeTab === "users" && filteredUsers.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">
            No users found.
          </p>
        ) : activeTab === "users" ? (
          <div className="grid gap-6">
            {filteredUsers.map((user) => (
              <div
                key={user._id}
                className="bg-white rounded-xl shadow hover:shadow-xl transition border border-gray-100 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {user.name || 'No name'}
                  </h3>
                  <p className="text-gray-600 mt-1">{user.email}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Role: <span className="font-medium text-gray-800">{user.role}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Status: <span className="font-medium text-gray-800">{user.isBlocked ? 'Blocked' : 'Active'}</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    Subscription Active: {user.subscriptionActive ? 'Yes' : 'No'}
                  </p>
                  <p className="text-sm text-gray-500">
                    Investment Made: {user.investmentMade ? 'Yes' : 'No'}
                  </p>
                  <p className="text-sm text-gray-500">
                    Joined: {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col space-y-3">
                  <select
                    value={user.role}
                    onChange={(e) => handleUpdateRole(user._id, e.target.value)}
                    className="px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                    disabled={loading}
                  >
                    <option value="entrepreneur">Entrepreneur</option>
                    <option value="investor">Investor</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    onClick={() => handleToggleBlock(user._id, user.isBlocked)}
                    disabled={loading}
                    className={`flex items-center justify-center px-4 py-2 text-sm font-medium text-white rounded-lg transition ${
                      user.isBlocked
                        ? 'bg-green-600 hover:bg-green-700 disabled:bg-green-400'
                        : 'bg-red-600 hover:bg-red-700 disabled:bg-red-400'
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
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default AdminDashboard;