const Project = require('../model/project-model');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;

const createProject = async (req, res) => {
  try {
    const {
      title,
      industry,
      description,
      shortDescription,
      mvpStatus,
      fundingAsk,
      stage,
      teamSize,
      marketAnalysis,
      financialProjections,
      tags,
    } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const { id: userId, role } = req.user;

    if (role !== 'entrepreneur') {
      return res.status(403).json({ message: 'Only entrepreneurs can create projects' });
    }

    // Input validation
    if (!title || !industry || !description || !shortDescription || !fundingAsk || !stage || !teamSize) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (isNaN(Number(fundingAsk)) || Number(fundingAsk) < 0) {
      return res.status(400).json({ message: 'Invalid funding ask amount' });
    }

    if (isNaN(Number(teamSize)) || Number(teamSize) < 1) {
      return res.status(400).json({ message: 'Invalid team size' });
    }

    if (shortDescription.length > 150) {
      return res.status(400).json({ message: 'Short description must be under 150 characters' });
    }

    // Handle file uploads to Cloudinary
    const images = [];
    const documents = [];
    const videos = [];

    if (req.files?.images) {
      const imageFiles = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
      for (const file of imageFiles) {
        const result = await cloudinary.uploader.upload_stream({
          folder: 'projects/images',
          resource_type: 'image',
          upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
        }, (error, result) => {
          if (error) throw new Error('Image upload failed');
          return result;
        }).end(file.buffer);
        images.push(result.secure_url);
      }
    }

    if (req.files?.documents) {
      const docFiles = Array.isArray(req.files.documents) ? req.files.documents : [req.files.documents];
      for (const file of docFiles) {
        const result = await cloudinary.uploader.upload_stream({
          folder: 'projects/documents',
          resource_type: 'raw',
          upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
        }, (error, result) => {
          if (error) throw new Error('Document upload failed');
          return result;
        }).end(file.buffer);
        documents.push(result.secure_url);
      }
    }

    if (req.files?.videos) {
      const videoFiles = Array.isArray(req.files.videos) ? req.files.videos : [req.files.videos];
      for (const file of videoFiles) {
        const result = await cloudinary.uploader.upload_stream({
          folder: 'projects/videos',
          resource_type: 'video',
          upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
        }, (error, result) => {
          if (error) throw new Error('Video upload failed');
          return result;
        }).end(file.buffer);
        videos.push(result.secure_url);
      }
    }

    const project = new Project({
      title,
      industry,
      description,
      shortDescription,
      mvpStatus: mvpStatus || 'concept',
      fundingAsk: Number(fundingAsk),
      stage: stage || 'idea',
      teamSize: Number(teamSize),
      marketAnalysis: marketAnalysis || '',
      financialProjections: financialProjections || '',
      tags: Array.isArray(tags) ? tags.map(tag => tag.trim()) : [],
      creator: userId,
      status: 'draft',
      images,
      documents,
      videos,
    });

    await project.save();
    res.status(201).json({ message: 'Project created successfully', project });
  } catch (err) {
    console.error('Create project error:', err);
    res.status(400).json({ message: err.message || 'Failed to create project' });
  }
};

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    if (!req.user || req.user.role !== 'entrepreneur') {
      return res.status(403).json({ message: 'Only entrepreneurs can update projects' });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.creator.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only update your own projects' });
    }

    const {
      title,
      industry,
      description,
      shortDescription,
      mvpStatus,
      fundingAsk,
      stage,
      teamSize,
      marketAnalysis,
      financialProjections,
      tags,
    } = req.body;

    // Update fields
    project.title = title || project.title;
    project.industry = industry || project.industry;
    project.description = description || project.description;
    project.shortDescription = shortDescription || project.shortDescription;
    project.mvpStatus = mvpStatus || project.mvpStatus;
    project.fundingAsk = fundingAsk ? Number(fundingAsk) : project.fundingAsk;
    project.stage = stage || project.stage;
    project.teamSize = teamSize ? Number(teamSize) : project.teamSize;
    project.marketAnalysis = marketAnalysis || project.marketAnalysis;
    project.financialProjections = financialProjections || project.financialProjections;
    project.tags = Array.isArray(tags) ? tags.map(tag => tag.trim()) : project.tags;

    // Handle file uploads to Cloudinary
    if (req.files) {
      if (req.files.images) {
        const imageFiles = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
        for (const file of imageFiles) {
          const result = await cloudinary.uploader.upload_stream({
            folder: 'projects/images',
            resource_type: 'image',
            upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
          }, (error, result) => {
            if (error) throw new Error('Image upload failed');
            return result;
          }).end(file.buffer);
          project.images.push(result.secure_url);
        }
      }

      if (req.files.documents) {
        const docFiles = Array.isArray(req.files.documents) ? req.files.documents : [req.files.documents];
        for (const file of docFiles) {
          const result = await cloudinary.uploader.upload_stream({
            folder: 'projects/documents',
            resource_type: 'raw',
            upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
          }, (error, result) => {
            if (error) throw new Error('Document upload failed');
            return result;
          }).end(file.buffer);
          project.documents.push(result.secure_url);
        }
      }

      if (req.files.videos) {
        const videoFiles = Array.isArray(req.files.videos) ? req.files.videos : [req.files.videos];
        for (const file of videoFiles) {
          const result = await cloudinary.uploader.upload_stream({
            folder: 'projects/videos',
            resource_type: 'video',
            upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
          }, (error, result) => {
            if (error) throw new Error('Video upload failed');
            return result;
          }).end(file.buffer);
          project.videos.push(result.secure_url);
        }
      }
    }

    await project.save();
    res.status(200).json({ message: 'Project updated successfully', project });
  } catch (err) {
    console.error('Update project error:', err);
    res.status(400).json({ message: err.message || 'Failed to update project' });
  }
};

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ status: 'published' })
      .populate('creator', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ projects });
  } catch (err) {
    console.error('Get projects error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getDraftProjects = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can view draft projects' });
    }
    const projects = await Project.find({ status: 'draft' })
      .populate('creator', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ projects });
  } catch (err) {
    console.error('Get draft projects error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    const project = await Project.findById(id).populate('creator', 'name email');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.status(200).json({ project });
  } catch (err) {
    console.error('Get project error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const publishProject = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const { role } = req.user;
    if (role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can publish projects' });
    }
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    project.status = 'published';
    await project.save();
    res.status(200).json({ message: 'Project published successfully', project });
  } catch (err) {
    console.error('Publish project error:', err);
    res.status(400).json({ message: err.message || 'Failed to publish project' });
  }
};

module.exports = { createProject, updateProject, getProjects, getDraftProjects, getProjectById, publishProject };