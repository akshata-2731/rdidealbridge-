import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const industries = ['Technology', 'Healthcare', 'Finance', 'Education', 'Energy', 'Retail', 'Other'];
const stages = ['idea', 'prototype', 'mvp', 'growth'];
const mvpStatuses = ['concept', 'prototype', 'beta', 'launched'];

const CreateProject: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    industry: 'Technology',
    description: '',
    shortDescription: '',
    mvpStatus: 'concept' as 'concept' | 'prototype' | 'beta' | 'launched',
    fundingAsk: '',
    stage: 'idea' as 'idea' | 'prototype' | 'mvp' | 'growth',
    teamSize: '',
    marketAnalysis: '',
    financialProjections: '',
    tags: [] as string[],
    images: [] as string[],
    documents: [] as string[],
    videos: [] as string[],
  });
  const [currentTag, setCurrentTag] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const cloudinaryRef = useRef<any>();
  const widgetRef = useRef<any>();

  // Initialize Cloudinary Upload Widget
  React.useEffect(() => {
    cloudinaryRef.current = (window as any).cloudinary;
    widgetRef.current = cloudinaryRef.current.createUploadWidget(
      {
        cloudName: 'idea-bridge',
        uploadPreset: 'upload',
        folder: 'projects',
        sources: ['local', 'url', 'camera'],
        multiple: true,
        maxFiles: 5, // Adjust per type in handleUpload
      },
      (error: any, result: any) => {
        if (!error && result && result.event === 'success') {
          const { secure_url, resource_type } = result.info;
          setFormData(prev => {
            if (resource_type === 'image') {
              return { ...prev, images: [...prev.images, secure_url] };
            } else if (resource_type === 'raw') {
              return { ...prev, documents: [...prev.documents, secure_url] };
            } else if (resource_type === 'video') {
              return { ...prev, videos: [...prev.videos, secure_url] };
            }
            return prev;
          });
        }
      }
    );
  }, []);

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

  const openWidget = (type: 'images' | 'documents' | 'videos') => {
    widgetRef.current.open();
    // Optionally, you can set resource_type dynamically if needed
  };

  const addTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()],
      }));
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const removeFile = (type: 'images' | 'documents' | 'videos', url: string) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((item: string) => item !== url),
    }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.title.trim()) newErrors.title = 'Project title is required';
    if (!formData.shortDescription.trim()) newErrors.shortDescription = 'Short description is required';
    if (!formData.description.trim()) newErrors.description = 'Detailed description is required';
    if (!formData.fundingAsk.trim()) newErrors.fundingAsk = 'Funding amount is required';
    if (!formData.teamSize.trim()) newErrors.teamSize = 'Team size is required';
    
    if (formData.fundingAsk && isNaN(Number(formData.fundingAsk))) {
      newErrors.fundingAsk = 'Please enter a valid amount';
    }
    
    if (formData.teamSize && isNaN(Number(formData.teamSize))) {
      newErrors.teamSize = 'Please enter a valid number';
    }
    
    if (formData.shortDescription.length > 150) {
      newErrors.shortDescription = 'Short description must be under 150 characters';
    }

    if (formData.images.length > 5) newErrors.images = 'Maximum 5 images allowed';
    if (formData.documents.length > 3) newErrors.documents = 'Maximum 3 documents allowed';
    if (formData.videos.length > 2) newErrors.videos = 'Maximum 2 videos allowed';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await axios.post(
        'http://localhost:5000/api/projects',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        }
      );
      if (response.status === 201) {
        navigate('/entrepreneur-dashboard');
      }
    } catch (err: any) {
      setErrors({ submit: err.response?.data?.message || 'Failed to create project' });
    } finally {
      setLoading(false);
    }
  };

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
                />
                {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title}</p>}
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {industries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {stages.map(stage => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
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
                />
                {errors.teamSize && <p className="text-red-600 text-sm mt-1">{errors.teamSize}</p>}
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
                />
                {errors.shortDescription && <p className="text-red-600 text-sm mt-1">{errors.shortDescription}</p>}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Media Uploads</h2>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Images (Max 5, JPEG/PNG, 10MB each)
                </label>
                <button
                  type="button"
                  onClick={() => openWidget('images')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Upload Images
                </button>
                {formData.images.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {formData.images.map((url, index) => (
                      <div key={index} className="relative">
                        <img src={url} alt={`Uploaded ${index}`} className="w-20 h-20 object-cover rounded" />
                        <button
                          type="button"
                          onClick={() => removeFile('images', url)}
                          className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {errors.images && <p className="text-red-600 text-sm mt-1">{errors.images}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Documents (Max 3, PDF/DOCX, 10MB each)
                </label>
                <button
                  type="button"
                  onClick={() => openWidget('documents')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Upload Documents
                </button>
                {formData.documents.length > 0 && (
                  <div className="mt-2 flex flex-col gap-1">
                    {formData.documents.map((url, index) => (
                      <div key={index} className="flex items-center">
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          Document {index + 1}
                        </a>
                        <button
                          type="button"
                          onClick={() => removeFile('documents', url)}
                          className="ml-2 text-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {errors.documents && <p className="text-red-600 text-sm mt-1">{errors.documents}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Videos (Max 2, MP4/MPEG, 10MB each)
                </label>
                <button
                  type="button"
                  onClick={() => openWidget('videos')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Upload Videos
                </button>
                {formData.videos.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {formData.videos.map((url, index) => (
                      <div key={index} className="relative">
                        <video src={url} controls className="w-40 h-24 rounded" />
                        <button
                          type="button"
                          onClick={() => removeFile('videos', url)}
                          className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {errors.videos && <p className="text-red-600 text-sm mt-1">{errors.videos}</p>}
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
              />
              {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Financial Information</h2>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label htmlFor="fundingAsk" className="block text-sm font-medium text-gray-700 mb-1">
                  Funding Ask (₹) *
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
                />
                {errors.fundingAsk && <p className="text-red-600 text-sm mt-1">{errors.fundingAsk}</p>}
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
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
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