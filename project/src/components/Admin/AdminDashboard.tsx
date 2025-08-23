import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Eye } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const AdminDashboard: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchDraftProjects = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/projects/draft', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });
        setProjects(response.data.projects || []);
      } catch (err: any) {
        console.error('Fetch draft projects error:', err);
        setError(err.response?.data?.message || 'Failed to fetch draft projects');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDraftProjects();
    }
  }, [user, token, isAuthenticated, navigate]);

  const handlePublish = async (projectId: string) => {
    setLoading(true);
    try {
      const response = await axios.put(
        `http://localhost:5000/api/projects/${projectId}/publish`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        }
      );
      console.log('Publish project response:', response.data);
      setProjects(projects.filter((project: any) => project._id !== projectId));
    } catch (err: any) {
      console.error('Publish project error:', err);
      setError(err.response?.data?.message || 'Failed to publish project');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (projectId: string) => {
    navigate(`/projects/${projectId}`);
  };

  return (
    <div className="min-h-screen bg-blue-800 text-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full space-y-8 bg-white p-10 rounded-lg shadow-md">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-extrabold text-blue-800">Admin Dashboard - Project Publishing</h2>
          <button onClick={() => navigate('/')} className="text-yellow-400 hover:text-yellow-500">
            <ArrowLeft className="h-6 w-6" />
          </button>
        </div>
        {error && <div className="text-red-500 text-sm text-center">{error}</div>}
        {loading && <p className="text-blue-800 text-center">Loading draft projects...</p>}
        {projects.length === 0 && !loading ? (
          <p className="text-blue-800 text-center">No draft projects available to publish.</p>
        ) : (
          <div className="space-y-4">
            {projects.map((project: any) => (
              <div key={project._id} className="border p-4 rounded-md flex justify-between items-center bg-blue-100">
                <div>
                  <h3 className="text-lg font-semibold text-blue-800">{project.title}</h3>
                  <p className="text-sm text-blue-600">{project.shortDescription}</p>
                  <p className="text-sm text-blue-600">Created by: {project.creator.name} ({project.creator.email})</p>
                  <p className="text-sm text-blue-600">Industry: {project.industry}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleViewDetails(project._id)}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    <Eye className="h-5 w-5 inline-block mr-2" />
                    View Details
                  </button>
                  <button
                    onClick={() => handlePublish(project._id)}
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-800 rounded-md hover:bg-blue-900 disabled:bg-blue-500"
                  >
                    <CheckCircle className="h-5 w-5 inline-block mr-2" />
                    {loading ? 'Publishing...' : 'Publish'}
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