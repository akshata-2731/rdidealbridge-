import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, X, Plus } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";
import { motion } from "framer-motion";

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
  entrepreneurEmail: string;
}

const AdminCreateProject = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isAdminProject, setIsAdminProject] = useState(false); // New state for admin-owned project
  const [formData, setFormData] = useState<ProjectFormData>({
    title: "",
    industry: "Technology",
    description: "",
    shortDescription: "",
    mvpStatus: "concept",
    fundingAsk: "",
    stage: "idea",
    teamSize: "",
    marketAnalysis: "",
    financialProjections: "",
    tags: [],
    entrepreneurEmail: "",
  });
  const [documents, setDocuments] = useState<File[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const validFiles = selectedFiles.filter((file) => {
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!validTypes.includes(file.type)) {
        setFormErrors((prev) => ({
          ...prev,
          documents: "Invalid file type. Allowed: PDF, DOCX",
        }));
        return false;
      }
      if (file.size > maxSize) {
        setFormErrors((prev) => ({
          ...prev,
          documents: "File size exceeds 5MB",
        }));
        return false;
      }
      return true;
    });

    const maxCount = 3;
    if (documents.length + validFiles.length > maxCount) {
      setFormErrors((prev) => ({
        ...prev,
        documents: `Maximum ${maxCount} documents allowed`,
      }));
      return;
    }

    setDocuments((prev) => [...prev, ...validFiles]);
    setFormErrors((prev) => ({
      ...prev,
      documents: "",
    }));
  };

  const removeFile = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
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
      setCurrentTag("");
      setFormErrors((prev) => ({ ...prev, tags: "" }));
    } else if (trimmedTag.length > 30) {
      setFormErrors((prev) => ({ ...prev, tags: "Tags must be 30 characters or less" }));
    } else if (!/^[a-zA-Z0-9\s-]+$/.test(trimmedTag)) {
      setFormErrors((prev) => ({ ...prev, tags: "Tags can only contain letters, numbers, spaces, or hyphens" }));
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

    if (!formData.title.trim()) newErrors.title = "Project title is required";
    if (!formData.shortDescription.trim()) newErrors.shortDescription = "Short description is required";
    if (!formData.description.trim()) newErrors.description = "Detailed description is required";
    if (!formData.fundingAsk.trim()) newErrors.fundingAsk = "Funding amount is required";
    if (!formData.teamSize.trim()) newErrors.teamSize = "Team size is required";
    if (!formData.industry.trim()) newErrors.industry = "Industry is required";
    if (!formData.stage.trim()) newErrors.stage = "Stage is required";
    if (!isAdminProject && !formData.entrepreneurEmail.trim()) newErrors.entrepreneurEmail = "Entrepreneur email is required";

    if (formData.fundingAsk && (isNaN(Number(formData.fundingAsk)) || Number(formData.fundingAsk) <= 0)) {
      newErrors.fundingAsk = "Please enter a valid positive amount";
    }

    if (formData.teamSize && (isNaN(Number(formData.teamSize)) || Number(formData.teamSize) < 1)) {
      newErrors.teamSize = "Please enter a valid number (1 or more)";
    }

    if (formData.shortDescription.length > 150) {
      newErrors.shortDescription = "Short description must be under 150 characters";
    }

    if (documents.length > 3) newErrors.documents = "Maximum 3 documents allowed";

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      let creatorId;
      if (!isAdminProject) {
        // Fetch user by email to get creatorId
        const usersResponse = await axios.get(
          `https://rdidealbridge.com/api/users`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        const entrepreneur = usersResponse.data.users.find(
          (user: any) => user.email === formData.entrepreneurEmail
        );

        if (!entrepreneur || entrepreneur.role !== "entrepreneur") {
          throw new Error("User not found or not an entrepreneur");
        }
        creatorId = entrepreneur._id;
      }

      const submitData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key !== "entrepreneurEmail" && value !== null && value !== undefined && value !== "") {
          if (key === "tags") {
            submitData.append(key, JSON.stringify(value));
          } else {
            submitData.append(key, value.toString());
          }
        }
      });
      if (creatorId) {
        submitData.append("creatorId", creatorId);
      }
      documents.forEach((file) => {
        submitData.append("documents", file);
      });

      const response = await axios.post(
        "https://rdidealbridge.com/api/admin/projects",
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      setSuccess("Project created successfully!");
      setTimeout(() => navigate("/admin-dashboard"), 2000);
    } catch (err: any) {
      console.error("Create project error:", err);
      setError(err.response?.data?.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-serif font-bold text-gray-900">
            Create Project
          </h2>
          <button
            onClick={() => navigate("/admin-dashboard")}
            className="flex items-center text-green-600 hover:text-green-700"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back to Dashboard
          </button>
        </div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-lg shadow-md border border-gray-200 space-y-6"
        >
          {error && (
            <div className="text-red-600 bg-red-50 py-3 px-4 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {success && (
            <div className="text-green-600 bg-green-50 py-3 px-4 rounded-lg border border-green-200">
              {success}
            </div>
          )}

          {/* Project Owner Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project Owner *
            </label>
            <select
              value={isAdminProject ? "admin" : "entrepreneur"}
              onChange={(e) => setIsAdminProject(e.target.value === "admin")}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none border-gray-300"
            >
              <option value="admin">Admin (Self)</option>
              <option value="entrepreneur">Entrepreneur</option>
            </select>
          </div>

          {/* Entrepreneur Email (Conditional) */}
          {!isAdminProject && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Entrepreneur Email *
              </label>
              <input
                type="email"
                name="entrepreneurEmail"
                value={formData.entrepreneurEmail}
                onChange={handleChange}
                required={!isAdminProject}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                  formErrors.entrepreneurEmail ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Enter entrepreneur's email"
                aria-describedby={formErrors.entrepreneurEmail ? "entrepreneurEmail-error" : undefined}
              />
              {formErrors.entrepreneurEmail && (
                <p id="entrepreneurEmail-error" className="text-red-600 text-sm mt-1">
                  {formErrors.entrepreneurEmail}
                </p>
              )}
            </div>
          )}

          {/* Project Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Project Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.title ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Enter project title"
              aria-describedby={formErrors.title ? "title-error" : undefined}
            />
            {formErrors.title && (
              <p id="title-error" className="text-red-600 text-sm mt-1">{formErrors.title}</p>
            )}
          </div>

          {/* Industry */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Industry *
            </label>
            <select
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.industry ? "border-red-300" : "border-gray-300"
              }`}
              aria-describedby={formErrors.industry ? "industry-error" : undefined}
            >
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
            {formErrors.industry && (
              <p id="industry-error" className="text-red-600 text-sm mt-1">{formErrors.industry}</p>
            )}
          </div>

          {/* Short Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Short Description * <span className="text-gray-500">({formData.shortDescription.length}/150)</span>
            </label>
            <textarea
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleChange}
              required
              maxLength={150}
              rows={2}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.shortDescription ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Brief description of your project"
              aria-describedby={formErrors.shortDescription ? "shortDescription-error" : undefined}
            />
            {formErrors.shortDescription && (
              <p id="shortDescription-error" className="text-red-600 text-sm mt-1">
                {formErrors.shortDescription}
              </p>
            )}
          </div>

          {/* Full Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.description ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Detailed description of your project"
              aria-describedby={formErrors.description ? "description-error" : undefined}
            />
            {formErrors.description && (
              <p id="description-error" className="text-red-600 text-sm mt-1">{formErrors.description}</p>
            )}
          </div>

          {/* Funding Ask */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Funding Ask ($) *
            </label>
            <input
              type="number"
              name="fundingAsk"
              value={formData.fundingAsk}
              onChange={handleChange}
              required
              min="0"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.fundingAsk ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Amount needed"
              aria-describedby={formErrors.fundingAsk ? "fundingAsk-error" : undefined}
            />
            {formErrors.fundingAsk && (
              <p id="fundingAsk-error" className="text-red-600 text-sm mt-1">{formErrors.fundingAsk}</p>
            )}
          </div>

          {/* Team Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Team Size *
            </label>
            <input
              type="number"
              name="teamSize"
              value={formData.teamSize}
              onChange={handleChange}
              required
              min="1"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.teamSize ? "border-red-300" : "border-gray-300"
              }`}
              placeholder="Number of team members"
              aria-describedby={formErrors.teamSize ? "teamSize-error" : undefined}
            />
            {formErrors.teamSize && (
              <p id="teamSize-error" className="text-red-600 text-sm mt-1">{formErrors.teamSize}</p>
            )}
          </div>

          {/* MVP Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              MVP Status *
            </label>
            <select
              name="mvpStatus"
              value={formData.mvpStatus}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.mvpStatus ? "border-red-300" : "border-gray-300"
              }`}
              aria-describedby={formErrors.mvpStatus ? "mvpStatus-error" : undefined}
            >
              {mvpStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {formErrors.mvpStatus && (
              <p id="mvpStatus-error" className="text-red-600 text-sm mt-1">{formErrors.mvpStatus}</p>
            )}
          </div>

          {/* Stage */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stage *
            </label>
            <select
              name="stage"
              value={formData.stage}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.stage ? "border-red-300" : "border-gray-300"
              }`}
              aria-describedby={formErrors.stage ? "stage-error" : undefined}
            >
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
            {formErrors.stage && (
              <p id="stage-error" className="text-red-600 text-sm mt-1">{formErrors.stage}</p>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags & Keywords
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                  formErrors.tags ? "border-red-300" : "border-gray-300"
                }`}
                placeholder="Add tags (e.g., AI, Healthcare, Mobile App)"
                aria-describedby={formErrors.tags ? "tags-error" : undefined}
              />
              <button
                type="button"
                onClick={addTag}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {formErrors.tags && (
              <p id="tags-error" className="text-red-600 text-sm mt-1">{formErrors.tags}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-2 text-green-600 hover:text-green-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Documents (PDF, DOCX - max 3 files, 5MB each)
            </label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none ${
                formErrors.documents ? "border-red-300" : "border-gray-300"
              }`}
              aria-describedby={formErrors.documents ? "documents-error" : undefined}
            />
            {formErrors.documents && (
              <p id="documents-error" className="text-red-600 text-sm mt-1">{formErrors.documents}</p>
            )}
            {documents.length > 0 && (
              <div className="mt-2 space-y-2">
                {documents.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm text-gray-600">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-green-400 transition"
          >
            {loading ? "Creating Project..." : "Create Project"}
          </button>
        </motion.form>
      </div>
    </div>
  );
};

export default AdminCreateProject;