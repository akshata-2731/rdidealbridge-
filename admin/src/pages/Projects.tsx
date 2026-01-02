import React, { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

interface Project {
  _id: string;
  title: string;
  creator: { name: string; email: string };
  industry: string;
  status: 'pending' | 'approved' | 'rejected';
  fundingAsk: string;
  mvpStatus: string;
  createdAt: string;
  shortDescription: string;
}

const Projects: React.FC = () => {
  const { token, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/projects');
      return;
    }

    const fetchProjects = async () => {
      try {
        const res = await axios.get(`${API_BASE}/admin/projects`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { search: searchTerm, industry: filterIndustry, status: filterStatus },
        });
        setProjects(res.data.projects || []);
      } catch (err) {
        console.error('Error fetching projects:', err);
      }
    };

    fetchProjects();
  }, [isAuthenticated, token, user, navigate, searchTerm, filterIndustry, filterStatus]);

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.creator.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry =
      filterIndustry === 'all' || project.industry === filterIndustry;
    const matchesStatus =
      filterStatus === 'all' || project.status === filterStatus;
    return matchesSearch && matchesIndustry && matchesStatus;
  });

  const handleApprove = async (projectId: string) => {
    try {
      await axios.put(
        `${API_BASE}/projects/${projectId}/publish`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setProjects((prev) =>
        prev.map((p) =>
          p._id === projectId ? { ...p, status: 'approved' } : p,
        ),
      );
    } catch (err) {
      console.error('Error approving project:', err);
    }
  };

  const handleReject = async (projectId: string) => {
    try {
      await axios.put(
        `${API_BASE}/projects/${projectId}/reject`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setProjects((prev) =>
        prev.map((p) =>
          p._id === projectId ? { ...p, status: 'rejected' } : p,
        ),
      );
    } catch (err) {
      console.error('Error rejecting project:', err);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return badges[status as keyof typeof badges];
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Project Management</h1>
        <button className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700">
          Export Projects
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow flex items-center">
          <Clock className="w-8 h-8 text-yellow-600" />
          <div className="ml-3">
            <p className="text-sm text-gray-600">Pending</p>
            <p className="text-2xl font-bold">
              {projects.filter((p) => p.status === 'pending').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex items-center">
          <CheckCircle className="w-8 h-8 text-green-600" />
          <div className="ml-3">
            <p className="text-sm text-gray-600">Approved</p>
            <p className="text-2xl font-bold">
              {projects.filter((p) => p.status === 'approved').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex items-center">
          <XCircle className="w-8 h-8 text-red-600" />
          <div className="ml-3">
            <p className="text-sm text-gray-600">Rejected</p>
            <p className="text-2xl font-bold">
              {projects.filter((p) => p.status === 'rejected').length}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow flex space-x-4">
        <input
          type="text"
          placeholder="Search..."
          className="flex-1 px-3 py-2 border rounded-lg"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          value={filterIndustry}
          onChange={(e) => setFilterIndustry(e.target.value)}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="all">All Industries</option>
          <option value="Technology">Technology</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Finance">Finance</option>
          <option value="Education">Education</option>
          <option value="Energy">Energy</option>
          <option value="Retail">Retail</option>
          <option value="Other">Other</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border rounded-lg"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                Project
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                Entrepreneur
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                Industry
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredProjects.map((p) => (
              <tr key={p._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{p.title}</td>
                <td className="px-6 py-4">{p.creator?.name}</td>
                <td className="px-6 py-4">{p.industry}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(
                      p.status,
                    )}`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-6 py-4 space-x-2">
                  <button className="text-blue-600 hover:text-blue-900">
                    <Eye className="w-4 h-4" />
                  </button>
                  {p.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(p._id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReject(p._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Projects;
