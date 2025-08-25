import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  Eye,
  Loader2,
  Layers,
  Clock,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";

const AdminDashboard: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchDraftProjects = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          "http://localhost:5000/api/projects/draft",
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );
        setProjects(response.data.projects || []);
      } catch (err: any) {
        console.error("Fetch draft projects error:", err);
        setError(
          err.response?.data?.message || "Failed to fetch draft projects"
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchDraftProjects();
  }, [user, token, isAuthenticated, navigate]);

  const handlePublish = async (projectId: string) => {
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
      setProjects((prev) =>
        prev.filter((project: any) => project._id !== projectId)
      );
    } catch (err: any) {
      console.error("Publish project error:", err);
      setError(err.response?.data?.message || "Failed to publish project");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center">
            <Clock className="w-10 h-10 text-yellow-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Draft Projects</p>
              <p className="text-2xl font-bold text-gray-900">
                {projects.length}
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center">
            <Layers className="w-10 h-10 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Published</p>
              <p className="text-2xl font-bold text-gray-900">
                {/* Example: replace with API count if needed */}
                0
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Reviewed</p>
              <p className="text-2xl font-bold text-gray-900">
                {/* Example: replace with API count if needed */}
                0
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow flex items-center">
          <input
            type="text"
            placeholder="Search projects..."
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

        {/* Project List */}
        {filteredProjects.length === 0 && !loading ? (
          <p className="text-center text-gray-600 text-lg">
            No draft projects available.
          </p>
        ) : (
          <div className="grid gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project._id}
                className="bg-white rounded-xl shadow hover:shadow-xl transition border border-gray-100 p-6 flex justify-between items-center"
              >
                {/* Project Info */}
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

                {/* Actions */}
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
