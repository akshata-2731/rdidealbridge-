import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, TrendingUp, Clock, Target, AlertCircle, Eye, Edit, Trash2, Mail } from 'lucide-react';
import axios from 'axios';

const EntrepreneurDashboard: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [userProjects, setUserProjects] = useState<any[]>([]);
  const [investorInterests, setInvestorInterests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated || !token || user?.role !== 'entrepreneur') {
        setError('You must be logged in as an entrepreneur to view this dashboard');
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching projects for user:', user?.id, 'role:', user?.role);
        // Fetch user's projects
        const projectsResponse = await axios.get('https://rdidealbridge.com/api/projects', {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        console.log('Projects Response:', projectsResponse.data);

        const filteredProjects = projectsResponse.data.projects.filter((p: any) => {
          console.log('Project Creator ID:', p.creator._id, 'User ID:', user?.id, 'Status:', p.status);
          return p.creator._id === user?.id;
        });
        console.log('Filtered Projects:', filteredProjects);

        // Fetch investor interests
        const interestsResponse = await axios.get('https://rdidealbridge.com/api/investor/requests', {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        console.log('Investor Interests Response:', interestsResponse.data);

        setUserProjects(filteredProjects);
        setInvestorInterests(interestsResponse.data.requests.filter((r: any) => 
          r.requestType === 'express-interest' && ['pending', 'approved'].includes(r.status)
        ));
        setLoading(false);
      } catch (err: any) {
        console.error('Fetch error:', err.response?.data || err.message);
        setError(err.response?.data?.message || 'Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, token, user]);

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

  const stats = [
    {
      title: 'Active Projects',
      value: userProjects.length.toString(),
      change: userProjects.length > 0 ? `+${userProjects.length} this month` : 'No projects yet',
      icon: TrendingUp,
      color: 'bg-blue-500'
    },
    {
      title: 'Pending Evaluations',
      value: userProjects.filter(p => p.status === 'draft').length.toString(),
      change: 'Due this week',
      icon: Clock,
      color: 'bg-orange-500'
    },
    {
      title: 'Funding Target',
      value: userProjects.length > 0 
        ? `₹${(userProjects.reduce((sum, p) => sum + p.fundingAsk, 0) / 100000).toFixed(1)}L`
        : '₹0L',
      change: 'Across all projects',
      icon: Target,
      color: 'bg-green-500'
    },
    {
      title: 'Investor Interest',
      value: investorInterests.length.toString(),
      change: investorInterests.length > 0 ? `+${investorInterests.length} this week` : 'No interest yet',
      icon: Mail,
      color: 'bg-purple-500'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your projects and track their progress
          </p>
        </div>

        {user?.subscriptionActive === false && (
          <div className="mb-8 bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-orange-600 mr-3" />
              <div>
                <h3 className="font-medium text-orange-800">Complete Your Payment</h3>
                <p className="text-orange-700 text-sm mt-1">
                  Your subscription is pending. Complete payment to access all features.
                </p>
                <Link 
                  to="/payment" 
                  className="inline-block mt-2 bg-orange-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-700 transition-colors"
                >
                  Complete Payment
                </Link>
              </div>
            </div>
          </div>
        )}

        {investorInterests.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Investor Interest</h2>
            <div className="space-y-4">
              {investorInterests.map((interest, index) => (
                <div key={index} className="flex items-center bg-blue-50 p-4 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-600 mr-3" />
                  <div>
                    <p className="text-gray-900">
                      An investor is interested in your project "{interest.project.title}" at{" "}
                      {new Date(interest.createdAt).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600">Status: {interest.status}</p>
                    <Link
                      to={`/project/${interest.project._id}`}
                      className="inline-flex items-center mt-2 text-blue-600 hover:text-blue-700 text-sm"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View Project
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/create-project"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Project
            </Link>
            {/* <Link
              to="/projects"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Browse All Projects
            </Link> */}
            <Link
              to="/evaluations"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              View Evaluations
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">My Projects</h2>
          </div>
          <div className="p-6">
            {userProjects.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {userProjects.map((project) => (
                  <div key={project._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                      <div className="flex space-x-2">
                        <Link to={`/project/${project._id}`} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link to={`/edit-project/${project._id}`} className="p-2 text-gray-400 hover:text-green-600 transition-colors">
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {project.shortDescription}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.mvpStatus)}`}>
                        {project.mvpStatus}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStageColor(project.stage)}`}>
                        {project.stage}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {project.industry}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        Funding Ask: <span className="font-medium text-gray-900">₹{(project.fundingAsk / 100000).toFixed(1)}L</span>
                      </div>
                      {project.evaluationScore && (
                        <div className="text-sm text-gray-600">
                          Score: <span className="font-medium text-green-600">{project.evaluationScore}/100</span>
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      Updated: {new Date(project.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
                <p className="text-gray-600 mb-6">Create your first project to get started</p>
                <Link
                  to="/create-project"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Project
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntrepreneurDashboard;