import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, MapPin, User, DollarSign } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const ProjectList: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        if (!token) {
          setError('Unauthorized: Please login first');
          setLoading(false);
          return;
        }

        const response = await axios.get(`${API_BASE}/projects`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        setProjects(response.data.projects);
        setLoading(false);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load projects');
        setLoading(false);
      }
    };

    fetchProjects();
  }, [token]);

  const industries = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.industry)),
    ).filter(Boolean);
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedIndustry === 'All') return projects;
    return projects.filter((p) => p.industry === selectedIndustry);
  }, [projects, selectedIndustry]);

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
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Explore Projects
        </h1>
        <p className="text-gray-600 mb-6">
          Discover innovative ideas from entrepreneurs and investors around the
          world
        </p>

        <div className="mb-8">
          <label
            htmlFor="industry"
            className="mr-3 font-medium text-gray-700"
          >
            Filter by Industry:
          </label>
          <select
            id="industry"
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project) => (
              <div
                key={project._id}
                className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300"
              >
                {project.coverPhoto ? (
                  <img
                    src={project.coverPhoto}
                    alt={project.title}
                    className="h-40 w-full object-cover"
                  />
                ) : (
                  <div className="h-40 bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-lg font-bold">
                    {project.title.slice(0, 1)}
                  </div>
                )}

                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-gray-600 text-sm line-clamp-3">
                    {project.shortDescription}
                  </p>

                  <div className="mt-4 flex flex-col gap-2 text-sm text-gray-700">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-gray-500" />
                      <span>{project.creator?.name || 'Unknown Founder'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-500" />
                      <span>{project.location || 'Global'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-500" />
                      <span>
                        {project.createdAt
                          ? new Date(
                              project.createdAt,
                            ).toLocaleDateString()
                          : 'Recently added'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign size={16} className="text-gray-500" />
                      <span>
                        {project.fundingAsk
                          ? `₹${project.fundingAsk}`
                          : 'N/A'}{' '}
                        goal
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {project.industry}
                    </span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      {project.stage}
                    </span>
                  </div>

                  <Link
                    to={`/project/${project._id}`}
                    className="mt-6 block w-full text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-600">
              No projects found in this industry.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectList;
