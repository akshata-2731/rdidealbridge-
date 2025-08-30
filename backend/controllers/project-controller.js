const Project = require('../model/project-model');
const User = require('../model/User');
const InvestorRequest = require('../model/investorRequest-model');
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

    const { id: userId, role, isBlocked } = req.user;

    if (isBlocked) {
      return res.status(403).json({ message: 'Your account is blocked' });
    }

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

    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }

    if (req.user.role !== 'entrepreneur') {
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
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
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

const getPublishedProjects = async (req, res) => {
  try {
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can view published projects' });
    }
    const projects = await Project.find({ status: 'published' })
      .populate('creator', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ projects });
  } catch (err) {
    console.error('Get published projects error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    const project = await Project.findById(id).populate('creator', 'name email');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    if (req.user.role === 'admin' || project.status === 'published' || project.creator.toString() === req.user.id) {
      res.status(200).json({ project });
    } else {
      return res.status(403).json({ message: 'You do not have permission to view this project' });
    }
  } catch (err) {
    console.error('Get project error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const publishProject = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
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

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete projects' });
    }
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    await Project.findByIdAndDelete(id);
    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error('Delete project error:', err);
    res.status(400).json({ message: err.message || 'Failed to delete project' });
  }
};

const getUsers = async (req, res) => {
  try {
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can view users' });
    }
    const users = await User.find({}, 'name email role createdAt isBlocked subscriptionActive subscriptionEnd investmentMade').sort({ createdAt: -1 });
    res.status(200).json({ users });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update user roles' });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    if (!['entrepreneur', 'investor', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();
    res.status(200).json({ message: 'User role updated successfully', user });
  } catch (err) {
    console.error('Update user role error:', err);
    res.status(400).json({ message: err.message || 'Failed to update user role' });
  }
};

const toggleUserBlock = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can block/unblock users' });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();
    res.status(200).json({ message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`, user });
  } catch (err) {
    console.error('Toggle user block error:', err);
    res.status(400).json({ message: err.message || 'Failed to toggle user block status' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete users' });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.findByIdAndDelete(id);
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(400).json({ message: err.message || 'Failed to delete user' });
  }
};

const getStats = async (req, res) => {
  try {
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can view stats' });
    }

    const draftProjects = await Project.countDocuments({ status: 'draft' });
    const publishedProjects = await Project.countDocuments({ status: 'published' });
    const fundedProjects = await Project.countDocuments({ status: 'funded' });
    const totalUsers = await User.countDocuments();
    const entrepreneurs = await User.countDocuments({ role: 'entrepreneur' });
    const investors = await User.countDocuments({ role: 'investor' });
    const admins = await User.countDocuments({ role: 'admin' });

    res.status(200).json({
      draftProjects,
      publishedProjects,
      fundedProjects,
      totalUsers,
      entrepreneurs,
      investors,
      admins,
    });
  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};



const contactAdmin = async (req, res) => {
  try {
    const { projectId, requestType, message } = req.body;
    if (!req.user || req.user.role !== 'investor') {
      return res.status(403).json({ message: 'Only investors can submit requests' });
    }
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    if (!['express-interest', 'schedule-call'].includes(requestType)) {
      return res.status(400).json({ message: 'Invalid request type' });
    }
    const project = await Project.findById(projectId).populate('creator', 'name email');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    const investorRequest = new InvestorRequest({
      investor: req.user.id,
      project: projectId,
      requestType,
      message: message || '',
      status: 'pending',
    });
    await investorRequest.save();
    res.status(201).json({ message: 'Request submitted to admin successfully' });
  } catch (err) {
    console.error('Contact admin error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getInvestorRequests = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can view investor requests' });
    }
    const requests = await InvestorRequest.find()
      .populate('investor', 'name email')
      .populate('project', 'title creator')
      .sort({ createdAt: -1 });
    res.status(200).json({ requests });
  } catch (err) {
    console.error('Get investor requests error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateInvestorRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update investor requests' });
    }
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const investorRequest = await InvestorRequest.findById(id);
    if (!investorRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }
    investorRequest.status = status;
    await investorRequest.save();
    res.status(200).json({ message: `Request ${status} successfully`, request: investorRequest });
  } catch (err) {
    console.error('Update investor request error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
module.exports = {
  createProject,
  updateProject,
  getProjects,
  getDraftProjects,
  getPublishedProjects,
  getProjectById,
  publishProject,
  deleteProject,
  getUsers,
  updateUserRole,
  toggleUserBlock,
  deleteUser,
  getStats,
  contactAdmin,
  getInvestorRequests,
  updateInvestorRequest,
};