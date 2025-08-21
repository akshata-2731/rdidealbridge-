import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { mockProjects } from '../../data/mockData';
import { TrendingUp, Eye, Filter, Star, AlertCircle } from 'lucide-react';

const InvestorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [featuredProjects] = useState(mockProjects.slice(0, 4));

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
      title: 'Available Projects',
      value: mockProjects.length.toString(),
      change: '+3 this week',
      icon: TrendingUp,
      color: 'bg-blue-500'
    },
    {
      title: 'High-Potential',
      value: '12',
      change: 'Score 80+',
      icon: Star,
      color: 'bg-yellow-500'
    },
    {
      title: 'New This Week',
      value: '3',
      change: 'Fresh opportunities',
      icon: TrendingUp,
      color: 'bg-green-500'
    },
    {
      title: 'Industries',
      value: '15+',
      change: 'Diverse sectors',
      icon: Filter,
      color: 'bg-purple-500'
    }
  ];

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
        {user?.subscriptionStatus === 'pending' && (
          <div className="mb-8 bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-orange-600 mr-3" />
              <div>
                <h3 className="font-medium text-orange-800">Complete Your Payment</h3>
                <p className="text-orange-700 text-sm mt-1">
                  Your subscription is pending. Complete payment to access detailed project information.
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

        {/* Stats */}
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

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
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
            <h2 className="text-xl font-semibold text-gray-900">Featured Projects</h2>
            <p className="text-sm text-gray-600 mt-1">High-potential opportunities curated for you</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredProjects.map((project) => (
                <div key={project.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                    <div className="flex items-center space-x-2">
                      {project.evaluationScore && project.evaluationScore >= 80 && (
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
                  
                  <div className="flex justify-between items-center mb-4">
                    <div className="text-sm text-gray-600">
                      Funding Ask: <span className="font-medium text-gray-900">₹{(project.fundingAsk / 100000).toFixed(1)}L</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Team: <span className="font-medium text-gray-900">{project.teamSize} members</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-gray-500">
                      By {project.entrepreneurName}
                    </div>
                    <Link
                      to={`/project/${project.id}`}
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