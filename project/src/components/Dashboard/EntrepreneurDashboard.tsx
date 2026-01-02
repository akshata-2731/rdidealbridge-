import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Plus,
  TrendingUp,
  Clock,
  Target,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  Mail,
} from 'lucide-react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

interface Stat {
  title: string;
  value: string;
  change: string;
  icon: React.ElementType;
  color: string;
}

const EntrepreneurDashboard: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [userProjects, setUserProjects] = useState<any[]>([]);
  const [investorInterests, setInvestorInterests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated || !token || user?.role !== 'entrepreneur') {
        setError('You must be logged in as an entrepreneur to view this dashboard');
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching projects for user:', user?.id, 'role:', user?.role);

        const projectsResponse = await axios.get(`${API_BASE}/projects`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        console.log('Projects Response:', projectsResponse.data);

        const filteredProjects = projectsResponse.data.projects.filter((p: any) => {
          console.log('Project Creator ID:', p.creator._id, 'User ID:', user?.id, 'Status:', p.status);
          return p.creator._id === user?.id;
        });
        console.log('Filtered Projects:', filteredProjects);

        const interestsResponse = await axios.get(`${API_BASE}/investor/requests`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        console.log('Investor Interests Response:', interestsResponse.data);

        setUserProjects(filteredProjects);
        setInvestorInterests(
          interestsResponse.data.requests.filter((r: any) =>
            r.requestType === 'express-interest' && ['pending', 'approved'].includes(r.status)
          )
        );
        setLoading(false);
      } catch (err: any) {
        const data = err.response?.data;
        console.error('Fetch error:', data || err.message);

        if (err.response?.status === 403 && data?.redirectTo) {
          navigate(data.redirectTo);
          return;
        }

        setError(data?.message || 'Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, token, user, navigate]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'concept': return 'bg-gray-100 text-gray-800';
      case 'prototype': return 'bg-blue-100 text-blue-800';
      case 'beta': return 'bg-yellow-100 text-yellow-800';
      case 'launched': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'idea': return 'bg-purple-100 text-purple-800';
      case 'prototype': return 'bg-blue-100 text-blue-800';
      case 'mvp': return 'bg-orange-100 text-orange-800';
      case 'growth': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const stats: Stat[] = [
    {
      title: 'Active Projects',
      value: userProjects.length.toString(),
      change: userProjects.length > 0 ? `+${userProjects.length} this month` : 'No projects yet',
      icon: TrendingUp,
      color: 'bg-blue-500',
    },
    {
      title: 'Pending Evaluations',
      value: userProjects.filter((p) => p.status === 'draft').length.toString(),
      change: 'Due this week',
      icon: Clock,
      color: 'bg-orange-500',
    },
    {
      title: 'Funding Target',
      value: userProjects.length > 0
        ? `₹${(userProjects.reduce((sum, p) => sum + p.fundingAsk, 0) / 100000).toFixed(1)}L`
        : '₹0L',
      change: 'Across all projects',
      icon: Target,
      color: 'bg-green-500',
    },
    {
      title: 'Investor Interest',
      value: investorInterests.length.toString(),
      change: investorInterests.length > 0 ? `+${investorInterests.length} this week` : 'No interest yet',
      icon: Mail,
      color: 'bg-purple-500',
    },
  ];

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
          <Link to="/" className="text-blue-600 hover:text-blue-700">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Entrepreneur Dashboard</h1>
          <p className="mt-2 text-xl text-gray-600">Manage your projects and track investor interest</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-500">{stat.change}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <Link
            to="/create-project"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Project
          </Link>
          {userProjects.length > 0 && (
            <Link
              to={`/projects/${userProjects[0]._id}/edit`}
              className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-all shadow-lg hover:shadow-xl"
            >
              <Edit className="w-5 h-5 mr-2" />
              Edit Project
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Your Projects</h2>
              {userProjects.length === 0 && (
                <Link to="/create-project" className="text-blue-600 hover:text-blue-700 font-medium flex items-center">
                  Create First Project <Plus className="w-4 h-4 ml-1" />
                </Link>
              )}
            </div>

            {userProjects.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects yet</h3>
                <p className="text-gray-600 mb-6">Create your first project to start attracting investors</p>
                <Link
                  to="/create-project"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all"
                >
                  Create Project
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {userProjects.map((project) => (
                  <div key={project._id} className="group border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all hover:-translate-y-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStageColor(project.stage)}`}>
                          {project.stage}
                        </span>
                        <h3 className="text-xl font-bold text-gray-900 mt-2">{project.title}</h3>
                        <p className="text-gray-600 mt-1">{project.shortDescription}</p>
                      </div>
                      {project.coverPhoto && (
                        <img src={project.coverPhoto} alt={project.title} className="w-20 h-20 object-cover rounded-lg" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center">
                          <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                          ₹{project.fundingAsk.toLocaleString()}
                        </span>
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.mvpStatus)}`}>
                          {project.mvpStatus}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link to={`/projects/${project._id}`} className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link to={`/projects/${project._id}/edit`} className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Investor Interests</h2>
            {investorInterests.length === 0 ? (
              <div className="text-center py-12">
                <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No investor interest yet</h3>
                <p className="text-gray-600 mb-6">Your project will appear here once investors show interest</p>
              </div>
            ) : (
              <div className="space-y-4">
                {investorInterests.map((interest) => (
                  <div key={interest._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{interest.investor?.name || 'Investor'}</h4>
                        <p className="text-sm text-gray-600">{interest.message || 'Expressed interest in your project'}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        interest.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {interest.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntrepreneurDashboard;
