// InvestorDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { TrendingUp, Eye, Filter, Star, AlertCircle } from 'lucide-react';
import axios from 'axios';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const InvestorDashboard: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const [featuredProjects, setFeaturedProjects] = useState<any[]>([]);
  const [interestedProjects, setInterestedProjects] = useState<any[]>([]);
  const [totalInvested, setTotalInvested] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated || !token || user?.role !== 'investor') {
        setError('You must be logged in as an investor to view this dashboard');
        setLoading(false);
        return;
      }

      try {
        // Fetch featured projects
        const projectsResponse = await axios.get(`${API_BASE}/projects`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // Fetch investor's interest / investment requests
        const interestsResponse = await axios.get(
          `${API_BASE}/investor/requests`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          },
        );

        const allRequests = interestsResponse.data.requests || [];

        // Requests from this investor
        const myRequests = allRequests.filter(
          (r: any) => r.investor?._id === user?.id,
        );

        // Amount actually invested – adjust status/field if your schema differs
        const myPaidRequests = myRequests.filter(
          (r: any) => r.status === 'paid' || r.status === 'completed',
        );
        const invested = myPaidRequests.reduce(
          (sum: number, r: any) => sum + (r.amount || 0),
          0,
        );

        setFeaturedProjects(projectsResponse.data.projects.slice(0, 4));
        setInterestedProjects(
          myRequests.filter(
            (r: any) => r.requestType === 'express-interest',
          ),
        );
        setTotalInvested(invested);
        setLoading(false);
      } catch (err: any) {
        console.error('Investor dashboard error:', err.response?.data || err);
        setError(
          err.response?.data?.message || 'Failed to load dashboard data',
        );
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, token, user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'concept':
        return 'bg-gray-100 text-gray-800';
      case 'prototype':
        return 'bg-blue-100 text-blue-800';
      case 'beta':
        return 'bg-yellow-100 text-yellow-800';
      case 'launched':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'idea':
        return 'bg-purple-100 text-purple-800';
      case 'prototype':
        return 'bg-blue-100 text-blue-800';
      case 'mvp':
        return 'bg-orange-100 text-orange-800';
      case 'growth':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const stats = [
    {
      title: 'Available Projects',
      value: featuredProjects.length.toString(),
      change:
        featuredProjects.length > 0
          ? `+${featuredProjects.length} this week`
          : 'No projects available',
      icon: TrendingUp,
      color: 'bg-blue-500',
    },
    {
      title: 'High-Potential',
      value: featuredProjects
        .filter((p) => p.evaluationScore >= 80)
        .length.toString(),
      change: 'Score 80+',
      icon: Star,
      color: 'bg-yellow-500',
    },
    {
      title: 'New This Week',
      value: featuredProjects
        .filter(
          (p) =>
            new Date(p.createdAt) >
            new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        )
        .length.toString(),
      change: 'Fresh opportunities',
      icon: TrendingUp,
      color: 'bg-green-500',
    },
    {
      title: 'Interested Projects',
      value: interestedProjects.length.toString(),
      change:
        interestedProjects.length > 0
          ? `+${interestedProjects.length} expressed`
          : 'No interests yet',
      icon: Filter,
      color: 'bg-purple-500',
    },
    {
      title: 'Total Invested',
      value:
        totalInvested > 0
          ? `₹${(totalInvested / 100000).toFixed(1)}L`
          : '₹0L',
      change: 'Across all projects',
      icon: TrendingUp,
      color: 'bg-indigo-500',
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
            Investment Opportunities, {user?.name}
          </h1>
          <p className="text-gray-600 mt-2">
            Discover high-potential startups and innovative projects
          </p>
        </div>

        {/* Subscription Alert */}
        {user?.subscriptionActive === false && (
          <div className="mb-8 bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-orange-600 mr-3" />
              <div>
                <h3 className="font-medium text-orange-800">
                  Complete Your Payment
                </h3>
                <p className="text-orange-700 text-sm mt-1">
                  Your subscription is pending. Complete payment to access
                  detailed project information.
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

        {/* Interested Projects */}
        {interestedProjects.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Your Interested Projects
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {interestedProjects.map((interest) => (
                <div
                  key={interest._id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {interest.project.title}
                    </h3>
                    <div className="text-sm text-gray-600">
                      Status:{' '}
                      <span className="font-medium">{interest.status}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {interest.project.shortDescription}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        interest.project.mvpStatus,
                      )}`}
                    >
                      {interest.project.mvpStatus}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStageColor(
                        interest.project.stage,
                      )}`}
                    >
                      {interest.project.stage}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {interest.project.industry}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <div className="text-sm text-gray-600">
                      Funding Ask:{' '}
                      <span className="font-medium text-gray-900">
                        ₹{(interest.project.fundingAsk / 100000).toFixed(1)}L
                      </span>
                    </div>
                    {interest.project.evaluationScore && (
                      <div className="text-sm text-gray-600">
                        Score:{' '}
                        <span className="font-medium text-green-600">
                          {interest.project.evaluationScore}/100
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-gray-500">
                      Expressed Interest:{' '}
                      {new Date(interest.createdAt).toLocaleString()}
                    </div>
                    <Link
                      to={`/project/${interest.project._id}`}
                      className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm hover:bg-blue-100 transition-colors"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm p-6 border border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Eye className="w-4 h-4 mr-2" />
              Browse All Projects
            </Link>
            <Link
              to="/projects?filter=high-potential"
              className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              <Star className="w-4 h-4 mr-2" />
              High-Potential Projects
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="w-4 h-4 mr-2" />
              Advanced Filters
            </Link>
          </div>
        </div>

        {/* Featured Projects */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Featured Projects
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              High-potential opportunities curated for you
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredProjects.map((project) => (
                <div
                  key={project._id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {project.title}
                    </h3>
                    <div className="flex items-center space-x-2">
                      {project.evaluationScore &&
                        project.evaluationScore >= 80 && (
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        )}
                      <span className="text-sm font-medium text-green-600">
                        {project.evaluationScore}/100
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {project.shortDescription}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        project.mvpStatus,
                      )}`}
                    >
                      {project.mvpStatus}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStageColor(
                        project.stage,
                      )}`}
                    >
                      {project.stage}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {project.industry}
                    </span>
                  </div>

                  <div className="flex justify-between items-center mb-4">
                    <div className="text-sm text-gray-600">
                      Funding Ask:{' '}
                      <span className="font-medium text-gray-900">
                        ₹{(project.fundingAsk / 100000).toFixed(1)}L
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Team:{' '}
                      <span className="font-medium text-gray-900">
                        {project.teamSize} members
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-xs text-gray-500">
                      By {project.creator.name}
                    </div>
                    <Link
                      to={`/project/${project._id}`}
                      className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm hover:bg-blue-100 transition-colors"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Link
                to="/projects"
                className="inline-flex items-center px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                View All Projects
                <TrendingUp className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestorDashboard;
