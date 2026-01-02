import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const industries = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Energy',
  'Retail',
  'Other',
];
const stages = ['idea', 'prototype', 'mvp', 'growth'];
const mvpStatuses = ['concept', 'prototype', 'beta', 'launched'];

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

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
  const [coverPhoto, setCoverPhoto] = useState<File | null>(null);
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
        const response = await axios.get(`${API_BASE}/projects`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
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

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleCoverPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024;

    if (!validTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        coverPhoto: 'Invalid file type. Allowed: JPEG, PNG, GIF',
      }));
      return;
    }
    if (file.size > maxSize) {
      setErrors((prev) => ({
        ...prev,
        coverPhoto: 'Cover photo size exceeds 5MB',
      }));
      return;
    }

    setCoverPhoto(file);
    setErrors((prev) => ({
      ...prev,
      coverPhoto: '',
    }));
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const maxSize = 5 * 1024 * 1024;

    const validFiles = selectedFiles.filter((file) => {
      if (!validTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          documents: `Invalid file type for ${file.name}. Allowed: PDF, DOCX`,
        }));
        return false;
      }
      if (file.size > maxSize) {
        setErrors((prev) => ({
          ...prev,
          documents: `File ${file.name} size exceeds 5MB`,
        }));
        return false;
      }
      return true;
    });

    const maxCount = 3;
    if (documents.length + validFiles.length > maxCount) {
      setErrors((prev) => ({
        ...prev,
        documents: `Maximum ${maxCount} documents allowed`,
      }));
      return;
    }

    setDocuments((prev) => [...prev, ...validFiles]);
    setErrors((prev) => ({
      ...prev,
      documents: '',
    }));
  };

  const removeDocument = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const removeCoverPhoto = () => {
    setCoverPhoto(null);
  };

  const addTag = () => {
    const trimmedTag = currentTag.trim();
    if (
      trimmedTag &&
      trimmedTag.length <= 30 &&
      !formData.tags.includes(trimmedTag) &&
      /^[a-zA-Z0-9\s-]+$/.test(trimmedTag)
    ) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, trimmedTag],
      }));
      setCurrentTag('');
      setErrors((prev) => ({ ...prev, tags: '' }));
    } else if (trimmedTag.length > 30) {
      setErrors((prev) => ({
        ...prev,
        tags: 'Tags must be 30 characters or less',
      }));
    } else if (!/^[a-zA-Z0-9\s-]+$/.test(trimmedTag)) {
      setErrors((prev) => ({
        ...prev,
        tags: 'Tags can only contain letters, numbers, spaces, or hyphens',
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.title.trim())
      newErrors.title = 'Project title is required';
    if (!formData.shortDescription.trim())
      newErrors.shortDescription = 'Short description is required';
    if (!formData.description.trim())
      newErrors.description = 'Detailed description is required';
    if (!formData.fundingAsk.trim())
      newErrors.fundingAsk = 'Funding amount is required';
    if (!formData.teamSize.trim())
      newErrors.teamSize = 'Team size is required';
    if (!formData.industry.trim())
      newErrors.industry = 'Industry is required';
    if (!formData.stage.trim()) newErrors.stage = 'Stage is required';

    if (
      formData.fundingAsk &&
      (isNaN(Number(formData.fundingAsk)) ||
        Number(formData.fundingAsk) <= 0)
    ) {
      newErrors.fundingAsk = 'Please enter a valid positive amount';
    }

    if (
      formData.teamSize &&
      (isNaN(Number(formData.teamSize)) ||
        Number(formData.teamSize) < 1)
    ) {
      newErrors.teamSize = 'Please enter a valid number (1 or more)';
    }

    if (formData.shortDescription.length > 150) {
      newErrors.shortDescription =
        'Short description must be under 150 characters';
    }

    if (documents.length > 3)
      newErrors.documents = 'Maximum 3 documents allowed';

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
        formDataToSend.append('coverPhoto', coverPhoto);
      }
      documents.forEach((doc) => {
        formDataToSend.append('documents', doc);
      });

      const response = await axios.post(
        `${API_BASE}/projects`,
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
          withCredentials: true,
        },
      );

      if (response.status === 201) {
        navigate('/entrepreneur-dashboard');
      }
    } catch (err: any) {
      console.error('Full error object:', err);
      console.error('Error response data:', err.response?.data);
      console.error('Error response status:', err.response?.status);

      if (
        err.response?.status === 400 &&
        err.response?.data?.message ===
          'You can only create one project. Please update your existing project instead.'
      ) {
        setHasExistingProject(true);
      }

      setErrors({
        submit:
          err.response?.data?.message || 'Failed to create project',
      });
    } finally {
      setLoading(false);
    }
  };

  if (checkingProject) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">
            Checking project status...
          </p>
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
              Each entrepreneur can only create one project. Please
              update your existing project instead.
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

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create New Project
          </h1>
          <p className="text-gray-600">
            Share your innovative idea with potential investors
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information, File Uploads, Description, Financial Info, Tags – unchanged from your version */}
          {/* ... keep the JSX body exactly as in your code above ... */}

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
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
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
