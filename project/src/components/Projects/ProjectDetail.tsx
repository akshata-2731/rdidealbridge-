import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Calendar, TrendingUp, Target, Star, MapPin, Globe, Mail } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, token, isAuthenticated } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        setProject(response.data.project);
        setLoading(false);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load project');
        setLoading(false);
      }
    };
    if (isAuthenticated && token) {
      fetchProject();
    } else {
      setError('You must be logged in to view this project');
      setLoading(false);
    }
  }, [id, token, isAuthenticated]);

  const handleExpressInterest = async () => {
    if (user?.role !== 'investor') {
      setError('Only investors can express interest in projects');
      return;
    }
    try {
      await axios.post(
        'http://localhost:5000/api/investor/contact-admin',
        { projectId: id, requestType: 'express-interest', message: `Investor ${user.name} is interested in project ${project.title}` },
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
      );
      setError('Request sent to Ideal Bridge successfully');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send request to admin');
    }
  };

  const handleContactEntrepreneur = () => {
    if (user?.role !== 'investor') {
      setError('Only investors can contact entrepreneurs');
      return;
    }
    if (!user?.email || !project?.creator?.email) {
      setError('Unable to send email: User or creator email not found');
      return;
    }
    const subject = encodeURIComponent(`Interest in Your Project: ${project.title}`);
    const body = encodeURIComponent(
      `Dear ${project.creator.name},\n\nI am interested in your project "${project.title}" on R&D Idea Bridge. I would like to discuss potential investment opportunities. Please let me know a convenient time to connect.\n\nBest regards,\n${user.name || 'Investor'}`
    );
    window.location.href = `mailto:${project.creator.email}?subject=${subject}&body=${body}`;
  };

  const handleScheduleCall = async () => {
    if (user?.role !== 'investor') {
      setError('Only investors can schedule calls');
      return;
    }
    try {
      await axios.post(
        'http://localhost:5000/api/investor/contact-admin',
        { projectId: id, requestType: 'schedule-call', message: `Investor ${user.name} requests to schedule a call for project ${project.title}` },
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
      );
      setError('Request sent to Ideal Bridge successfully');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send request to admin');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Project not found'}</h1>
          <Link to="/projects" className="text-blue-600 hover:text-blue-700">
            Back to projects
          </Link>
        </div>
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            to="/projects"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to projects
          </Link>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{project.title}</h1>
                <div className="flex flex-wrap gap-3 mb-6">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.mvpStatus)}`}>
                    {project.mvpStatus}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStageColor(project.stage)}`}>
                    {project.stage}
                  </span>
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {project.industry}
                  </span>
                </div>
              </div>
              
              {project.evaluationScore && (
                <div className="text-center bg-green-50 rounded-lg p-4 ml-6">
                  <div className="flex items-center justify-center space-x-1 mb-1">
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                    <span className="text-2xl font-bold text-green-600">
                      {project.evaluationScore}
                    </span>
                    <span className="text-gray-500">/100</span>
                  </div>
                  <div className="text-sm text-gray-600">Evaluation Score</div>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="text-center">
                <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">₹{(project.fundingAsk / 100000).toFixed(1)}L</div>
                <div className="text-sm text-gray-600">Funding Ask</div>
              </div>
              <div className="text-center">
                <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{project.teamSize}</div>
                <div className="text-sm text-gray-600">Team Members</div>
              </div>
              <div className="text-center">
                <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{new Date(project.createdAt).toLocaleDateString()}</div>
                <div className="text-sm text-gray-600">Created</div>
              </div>
              <div className="text-center">
                <Target className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900 capitalize">{project.stage}</div>
                <div className="text-sm text-gray-600">Current Stage</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Project Description</h2>
              <p className="text-gray-700 leading-relaxed">{project.description}</p>
            </div>

            {project.marketAnalysis && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Market Analysis</h2>
                <p className="text-gray-700 leading-relaxed">{project.marketAnalysis}</p>
              </div>
            )}

            {project.financialProjections && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Financial Projections</h2>
                <p className="text-gray-700 leading-relaxed">{project.financialProjections}</p>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Technologies & Keywords</h2>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {project.documents && project.documents.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Documents</h2>
                <div className="space-y-2">
                  {project.documents.map((doc: string, index: number) => (
                    <a
                      key={index}
                      href={doc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline block"
                    >
                      Document {index + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Entrepreneur</h2>
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900">{project.creator.name}</h3>
                <p className="text-sm text-gray-600">Project Lead</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  Mumbai, India
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Globe className="w-4 h-4 mr-2" />
                  5+ years experience
                </div>
              </div>
              
              <div className="mt-6 space-y-2">
                <button
                  onClick={handleContactEntrepreneur}
                  disabled={user?.role !== 'investor'}
                  className={`w-full py-2 px-4 rounded-lg flex items-center justify-center transition-colors ${
                    user?.role === 'investor'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Entrepreneur
                </button>
                <button
                  onClick={handleScheduleCall}
                  disabled={user?.role !== 'investor'}
                  className={`w-full py-2 px-4 rounded-lg flex items-center justify-center transition-colors ${
                    user?.role === 'investor'
                      ? 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'border border-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Request to Schedule Call
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Timeline</h2>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  <div>
                    <div className="font-medium text-gray-900">Project Created</div>
                    <div className="text-sm text-gray-600">{new Date(project.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  <div>
                    <div className="font-medium text-gray-900">Last Updated</div>
                    <div className="text-sm text-gray-600">{new Date(project.updatedAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                  <div>
                    <div className="font-medium text-gray-900">Current Stage</div>
                    <div className="text-sm text-gray-600 capitalize">{project.stage}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Investment Details</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Funding Ask:</span>
                  <span className="font-medium text-gray-900">₹{(project.fundingAsk / 100000).toFixed(1)}L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Industry:</span>
                  <span className="font-medium text-gray-900">{project.industry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Stage:</span>
                  <span className="font-medium text-gray-900 capitalize">{project.stage}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">MVP Status:</span>
                  <span className="font-medium text-gray-900 capitalize">{project.mvpStatus}</span>
                </div>
              </div>
              
              <button
                onClick={handleExpressInterest}
                disabled={user?.role !== 'investor'}
                className={`w-full bg-green-600 text-white py-3 px-4 rounded-lg mt-6 font-medium transition-colors ${
                  user?.role === 'investor' ? 'hover:bg-green-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Express Interest
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;