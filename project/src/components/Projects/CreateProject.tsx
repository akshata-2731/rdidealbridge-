import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const industries = ['Technology', 'Healthcare', 'Finance', 'Education', 'Energy', 'Retail', 'Other'];
const stages = ['idea', 'prototype', 'mvp', 'growth'];
const mvpStatuses = ['concept', 'prototype', 'beta', 'launched'];

interface ProjectFormData {
  title: string;
  industry: string;
  description: string;
  shortDescription: string;
  mvpStatus: 'concept' | 'prototype' | 'beta' | 'launched';
  fundingAsk: string;
  stage: 'idea' | 'prototype' | 'mvp' | 'growth';
  teamSize: string;
  marketAnalysis: string;
  financialProjections: string;
  tags: string[];
}

const CreateProject: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ProjectFormData>({
    title: '',
    industry: 'Technology',
    description: '',
    shortDescription: '',
    mvpStatus: 'concept',
    fundingAsk: '',
    stage: 'idea',
    teamSize: '',
    marketAnalysis: '',
    financialProjections: '',
    tags: [],
  });
  const [coverPhoto, setCoverPhoto] = useState<File | null>(null); // Renamed to coverPhoto
  const [documents, setDocuments] = useState<File[]>([]);
  const [currentTag, setCurrentTag] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [hasExistingProject, setHasExistingProject] = useState(false);
  const [checkingProject, setCheckingProject] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'entrepreneur') {
      navigate('/login');
      return;
    }

    const checkExistingProject = async () => {
      try {
        const API_URL = 'https://rdidealbridge.com';
        const response = await axios.get(`${API_URL}/api/projects`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.projects && response.data.projects.length > 0) {
          setHasExistingProject(true);
        }
      } catch (err) {
        console.error('Error checking for existing projects:', err);
      } finally {
        setCheckingProject(false);
      }
    };

    checkExistingProject();
  }, [isAuthenticated, user, navigate, token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleCoverPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB to match backend

    if (!validTypes.includes(file.type)) {
      setErrors(prev => ({
        ...prev,
        coverPhoto: 'Invalid file type. Allowed: JPEG, PNG, GIF',
      }));
      return;
    }
    if (file.size > maxSize) {
      setErrors(prev => ({
        ...prev,
        coverPhoto: 'Cover photo size exceeds 5MB',
      }));
      return;
    }

    setCoverPhoto(file);
    setErrors(prev => ({
      ...prev,
      coverPhoto: '',
    }));
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    const validFiles = selectedFiles.filter(file => {
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          documents: `Invalid file type for ${file.name}. Allowed: PDF, DOCX`,
        }));
        return false;
      }
      if (file.size > maxSize) {
        setErrors(prev => ({
          ...prev,
          documents: `File ${file.name} size exceeds 5MB`,
        }));
        return false;
      }
      return true;
    });

    const maxCount = 3;
    if (documents.length + validFiles.length > maxCount) {
      setErrors(prev => ({
        ...prev,
        documents: `Maximum ${maxCount} documents allowed`,
      }));
      return;
    }

    setDocuments(prev => [...prev, ...validFiles]);
    setErrors(prev => ({
      ...prev,
      documents: '',
    }));
  };

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const removeCoverPhoto = () => {
    setCoverPhoto(null);
  };

  const addTag = () => {
    const trimmedTag = currentTag.trim();
    if (trimmedTag && trimmedTag.length <= 30 && !formData.tags.includes(trimmedTag) && /^[a-zA-Z0-9\s-]+$/.test(trimmedTag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, trimmedTag],
      }));
      setCurrentTag('');
      setErrors(prev => ({ ...prev, tags: '' }));
    } else if (trimmedTag.length > 30) {
      setErrors(prev => ({ ...prev, tags: 'Tags must be 30 characters or less' }));
    } else if (!/^[a-zA-Z0-9\s-]+$/.test(trimmedTag)) {
      setErrors(prev => ({ ...prev, tags: 'Tags can only contain letters, numbers, spaces, or hyphens' }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.title.trim()) newErrors.title = 'Project title is required';
    if (!formData.shortDescription.trim()) newErrors.shortDescription = 'Short description is required';
    if (!formData.description.trim()) newErrors.description = 'Detailed description is required';
    if (!formData.fundingAsk.trim()) newErrors.fundingAsk = 'Funding amount is required';
    if (!formData.teamSize.trim()) newErrors.teamSize = 'Team size is required';
    if (!formData.industry.trim()) newErrors.industry = 'Industry is required';
    if (!formData.stage.trim()) newErrors.stage = 'Stage is required';

    if (formData.fundingAsk && (isNaN(Number(formData.fundingAsk)) || Number(formData.fundingAsk) <= 0)) {
      newErrors.fundingAsk = 'Please enter a valid positive amount';
    }

    if (formData.teamSize && (isNaN(Number(formData.teamSize)) || Number(formData.teamSize) < 1)) {
      newErrors.teamSize = 'Please enter a valid number (1 or more)';
    }

    if (formData.shortDescription.length > 150) {
      newErrors.shortDescription = 'Short description must be under 150 characters';
    }

    if (documents.length > 3) newErrors.documents = 'Maximum 3 documents allowed';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      console.log('Validation errors:', errors);
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'tags') {
            formDataToSend.append(key, JSON.stringify(value));
          } else {
            formDataToSend.append(key, value.toString());
          }
        }
      });

      if (coverPhoto) {
        formDataToSend.append('coverPhoto', coverPhoto); // Changed to 'coverPhoto' to match backend
      }
      documents.forEach(doc => {
        formDataToSend.append('documents', doc); // Changed to 'documents' to match backend
      });

      const API_URL = 'https://rdidealbridge.com';
      const response = await axios.post(`${API_URL}/api/projects`, formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 201) {
        navigate('/entrepreneur-dashboard');
      }
    } catch (err: any) {
      console.error('Full error object:', err);
      console.error('Error response data:', err.response?.data);
      console.error('Error response status:', err.response?.status);

      if (err.response?.status === 400 && err.response?.data?.message === 'You can only create one project. Please update your existing project instead.') {
        setHasExistingProject(true);
      }

      setErrors({ submit: err.response?.data?.message || 'Failed to create project' });
    } finally {
      setLoading(false);
    }
  };

  if (checkingProject) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking project status...</p>
        </div>
      </div>
    );
  }

  if (hasExistingProject) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              You Already Have a Project
            </h2>
            <p className="text-gray-600 mb-6">
              Each entrepreneur can only create one project. Please update your existing project instead.
            </p>
            <Link
              to="/entrepreneur-dashboard"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link
            to="/entrepreneur-dashboard"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to dashboard
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Project</h1>
          <p className="text-gray-600">
            Share your innovative idea with potential investors
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="lg:col-span-2">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.title ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter your project title"
                  aria-required="true"
                  aria-describedby={errors.title ? 'title-error' : undefined}
                />
                {errors.title && (
                  <p id="title-error" className="text-red-600 text-sm mt-1">{errors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-1">
                  Industry *
                </label>
                <select
                  id="industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.industry ? 'border-red-300' : 'border-gray-300'
                  }`}
                  aria-required="true"
                  aria-describedby={errors.industry ? 'industry-error' : undefined}
                >
                  {industries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
                {errors.industry && (
                  <p id="industry-error" className="text-red-600 text-sm mt-1">{errors.industry}</p>
                )}
              </div>

              <div>
                <label htmlFor="stage" className="block text-sm font-medium text-gray-700 mb-1">
                  Current Stage *
                </label>
                <select
                  id="stage"
                  name="stage"
                  value={formData.stage}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.stage ? 'border-red-300' : 'border-gray-300'
                  }`}
                  aria-required="true"
                  aria-describedby={errors.stage ? 'stage-error' : undefined}
                >
                  {stages.map(stage => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
                {errors.stage && (
                  <p id="stage-error" className="text-red-600 text-sm mt-1">{errors.stage}</p>
                )}
              </div>

              <div>
                <label htmlFor="mvpStatus" className="block text-sm font-medium text-gray-700 mb-1">
                  MVP Status *
                </label>
                <select
                  id="mvpStatus"
                  name="mvpStatus"
                  value={formData.mvpStatus}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-required="true"
                >
                  {mvpStatuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="teamSize" className="block text-sm font-medium text-gray-700 mb-1">
                  Team Size *
                </label>
                <input
                  type="number"
                  id="teamSize"
                  name="teamSize"
                  value={formData.teamSize}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.teamSize ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Number of team members"
                  min="1"
                  aria-required="true"
                  aria-describedby={errors.teamSize ? 'teamSize-error' : undefined}
                />
                {errors.teamSize && (
                  <p id="teamSize-error" className="text-red-600 text-sm mt-1">{errors.teamSize}</p>
                )}
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="shortDescription" className="block text-sm font-medium text-gray-700 mb-1">
                  Short Description * <span className="text-gray-500">({formData.shortDescription.length}/150)</span>
                </label>
                <textarea
                  id="shortDescription"
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleChange}
                  rows={2}
                  maxLength={150}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.shortDescription ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Brief summary of your project (max 150 characters)"
                  aria-required="true"
                  aria-describedby={errors.shortDescription ? 'shortDescription-error' : undefined}
                />
                {errors.shortDescription && (
                  <p id="shortDescription-error" className="text-red-600 text-sm mt-1">{errors.shortDescription}</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">File Uploads</h2>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label htmlFor="coverPhoto" className="block text-sm font-medium text-gray-700 mb-1">
                  Cover Photo (JPEG/PNG/GIF, Max 5MB)
                </label>
                <input
                  type="file"
                  id="coverPhoto"
                  name="coverPhoto"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleCoverPhotoChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-describedby={errors.coverPhoto ? 'coverPhoto-error' : undefined}
                />
                {errors.coverPhoto && <p id="coverPhoto-error" className="text-red-600 text-sm mt-1">{errors.coverPhoto}</p>}
                {coverPhoto && (
                  <div className="mt-2 flex items-center">
                    <span className="text-blue-600">{coverPhoto.name}</span>
                    <button
                      type="button"
                      onClick={removeCoverPhoto}
                      className="ml-2 text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="documents" className="block text-sm font-medium text-gray-700 mb-1">
                  Documents (Max 3, PDF/DOCX, 5MB each)
                </label>
                <input
                  type="file"
                  id="documents"
                  name="documents"
                  accept=".pdf,.docx"
                  multiple
                  onChange={handleDocumentChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-describedby={errors.documents ? 'documents-error' : undefined}
                />
                {errors.documents && <p id="documents-error" className="text-red-600 text-sm mt-1">{errors.documents}</p>}
                {documents.length > 0 && (
                  <div className="mt-2 flex flex-col gap-1">
                    {documents.map((file, index) => (
                      <div key={index} className="flex items-center">
                        <span className="text-blue-600">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeDocument(index)}
                          className="ml-2 text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Detailed Description</h2>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Project Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={8}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Provide a detailed description of your project, including the problem it solves, your solution, and target market"
                aria-required="true"
                aria-describedby={errors.description ? 'description-error' : undefined}
              />
              {errors.description && (
                <p id="description-error" className="text-red-600 text-sm mt-1">{errors.description}</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Financial Information</h2>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label htmlFor="fundingAsk" className="block text-sm font-medium text-gray-700 mb-1">
                  Funding Ask ($) *
                </label>
                <input
                  type="number"
                  id="fundingAsk"
                  name="fundingAsk"
                  value={formData.fundingAsk}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.fundingAsk ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 2500000"
                  min="1"
                  aria-required="true"
                  aria-describedby={errors.fundingAsk ? 'fundingAsk-error' : undefined}
                />
                {errors.fundingAsk && (
                  <p id="fundingAsk-error" className="text-red-600 text-sm mt-1">{errors.fundingAsk}</p>
                )}
              </div>

              <div>
                <label htmlFor="marketAnalysis" className="block text-sm font-medium text-gray-700 mb-1">
                  Market Analysis
                </label>
                <textarea
                  id="marketAnalysis"
                  name="marketAnalysis"
                  value={formData.marketAnalysis}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe your target market, market size, and competitive landscape"
                />
              </div>

              <div>
                <label htmlFor="financialProjections" className="block text-sm font-medium text-gray-700 mb-1">
                  Financial Projections
                </label>
                <textarea
                  id="financialProjections"
                  name="financialProjections"
                  value={formData.financialProjections}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Provide revenue projections, break-even analysis, and expected ROI"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Tags & Keywords</h2>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add tags (e.g., AI, Healthcare, Mobile App)"
                  aria-describedby={errors.tags ? 'tags-error' : undefined}
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {errors.tags && (
                <p id="tags-error" className="text-red-600 text-sm mt-1">{errors.tags}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {errors.submit && (
            <div className="bg-red-100 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          <div className="flex justify-end space-x-4">
            <Link
              to="/entrepreneur-dashboard"
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Create Project
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProject;