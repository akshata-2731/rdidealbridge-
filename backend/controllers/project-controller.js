const Project = require('../model/project-model');
const mongoose = require('mongoose');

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
    });

    await project.save();
    res.status(201).json({ message: 'Project created successfully', project });
  } catch (err) {
    console.error('Create project error:', err);
    res.status(400).json({ message: err.message || 'Failed to create project' });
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

module.exports = { createProject, getProjects, getDraftProjects, getProjectById, publishProject };