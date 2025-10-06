const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
  },
  industry: {
    type: String,
    required: [true, 'Industry is required'],
    enum: ['Technology', 'Healthcare', 'Finance', 'Education', 'Energy', 'Retail', 'Other'],
    default: 'Technology',
  },
  description: {
    type: String,
    required: [true, 'Project description is required'],
    trim: true,
  },
  shortDescription: {
    type: String,
    required: [true, 'Short description is required'],
    trim: true,
    maxlength: [150, 'Short description must be under 150 characters'],
  },
  mvpStatus: {
    type: String,
    enum: ['concept', 'prototype', 'beta', 'launched'],
    default: 'concept',
  },
  fundingAsk: {
    type: Number,
    required: [true, 'Funding ask is required'],
    min: [0, 'Funding ask cannot be negative'],
  },
  stage: {
    type: String,
    enum: ['idea', 'prototype', 'mvp', 'growth'],
    default: 'idea',
  },
  teamSize: {
    type: Number,
    required: [true, 'Team size is required'],
    min: [1, 'Team size must be at least 1'],
  },
  marketAnalysis: {
    type: String,
    trim: true,
  },
  financialProjections: {
    type: String,
    trim: true,
  },
  tags: {
    type: [String],
    default: [],
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator is required'],
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'funded'],
    default: 'draft',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  isAdminProject: {
    type: Boolean,
    default: false,
  },
  evaluationScore: {
    type: Number,
    min: 0,
    max: 100,
  },
  coverPhoto: {
    type: String, // S3 URL for the cover image
    default: null,
  },
  documents: {
    type: [String], // S3 URLs for PDFs/DOCX
    default: [],
  },
  videos: {
    type: [String], // Cloudinary URLs for videos
    default: [],
  },
});

projectSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Project', projectSchema);