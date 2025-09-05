const Project = require('../model/project-model');
const User = require('../model/User');
const InvestorRequest = require('../model/investorRequest-model');
const mongoose = require('mongoose');
const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// AWS S3 Config
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

// Helper: Upload a single file buffer to S3
const uploadToS3 = async (file, folder) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `${folder}/${uuidv4()}-${file.originalname}`,
    Body: file.buffer,
    ContentType: file.mimetype,
    // ACL: 'public-read',
  };
  const result = await s3.upload(params).promise();
  return result.Location;
};

const createProject = async (req, res) => {
  try {
    console.log('Received request body:', req.body);
    console.log('Received files:', req.files);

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

    // Log each field individually
    console.log('Title:', title, typeof title);
    console.log('Industry:', industry, typeof industry);
    console.log('Description:', description, typeof description);
    console.log('ShortDescription:', shortDescription, typeof shortDescription);
    console.log('FundingAsk:', fundingAsk, typeof fundingAsk);
    console.log('Stage:', stage, typeof stage);
    console.log('TeamSize:', teamSize, typeof teamSize);
    console.log('Tags:', tags, typeof tags);

    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const { id: userId, role, isBlocked } = req.user;

    if (isBlocked) return res.status(403).json({ message: 'Your account is blocked' });
    if (role !== 'entrepreneur') return res.status(403).json({ message: 'Only entrepreneurs can create projects' });

    // Enhanced validation with specific error messages
    const missingFields = [];
    if (!title || title.trim() === '') missingFields.push('title');
    if (!industry || industry.trim() === '') missingFields.push('industry');
    if (!description || description.trim() === '') missingFields.push('description');
    if (!shortDescription || shortDescription.trim() === '') missingFields.push('shortDescription');
    if (!fundingAsk || fundingAsk.toString().trim() === '') missingFields.push('fundingAsk');
    if (!stage || stage.trim() === '') missingFields.push('stage');
    if (!teamSize || teamSize.toString().trim() === '') missingFields.push('teamSize');

    if (missingFields.length > 0) {
      console.log('Missing fields:', missingFields);
      return res.status(400).json({ 
        message: 'Missing required fields',
        missingFields: missingFields 
      });
    }

    if (isNaN(Number(fundingAsk)) || Number(fundingAsk) <= 0) {
      return res.status(400).json({ message: 'Invalid funding ask amount' });
    }

    if (isNaN(Number(teamSize)) || Number(teamSize) < 1) {
      return res.status(400).json({ message: 'Invalid team size' });
    }

    if (shortDescription.length > 150) {
      return res.status(400).json({ message: 'Short description must be under 150 characters' });
    }

    // Parse tags - handle various formats
    let parsedTags = [];
    if (tags) {
      try {
        if (typeof tags === 'string') {
          if (tags.startsWith('[') && tags.endsWith(']')) {
            parsedTags = JSON.parse(tags);
          } else {
            parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
          }
        } else if (Array.isArray(tags)) {
          parsedTags = tags;
        }
        
        if (!Array.isArray(parsedTags)) {
          throw new Error('Tags must be an array');
        }
      } catch (err) {
        console.error('Tags parsing error:', err);
        return res.status(400).json({ 
          message: 'Invalid tags format. Please provide an array or comma-separated list' 
        });
      }
    }

    console.log('Parsed tags:', parsedTags);

    // Upload documents to S3
    const documents = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const url = await uploadToS3(file, 'projects/documents');
        documents.push(url);
      }
    }

    const project = new Project({
      title: title.trim(),
      industry: industry.trim(),
      description: description.trim(),
      shortDescription: shortDescription.trim(),
      mvpStatus: mvpStatus || 'concept',
      fundingAsk: Number(fundingAsk),
      stage: stage,
      teamSize: Number(teamSize),
      marketAnalysis: marketAnalysis || '',
      financialProjections: financialProjections || '',
      tags: parsedTags.map(tag => tag.trim()),
      creator: userId,
      status: 'draft',
      documents,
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
    if (!project) return res.status(404).json({ message: 'Project not found' });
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
    project.tags = tags ? JSON.parse(tags).map(tag => tag.trim()) : project.tags;

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const url = await uploadToS3(file, 'projects/documents');
        project.documents.push(url);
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
    let projects;
    if (req.user && req.user.role === 'entrepreneur') {
      projects = await Project.find({ creator: req.user.id })
        .populate('creator', 'name email')
        .sort({ createdAt: -1 });
    } else {
      projects = await Project.find({ status: 'published' })
        .populate('creator', 'name email')
        .sort({ createdAt: -1 });
    }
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
    if (!req.user || req.user.isBlocked) {
      return res.status(403).json({ message: req.user ? 'Your account is blocked' : 'Authentication required' });
    }

    let requests;
    if (req.user.role === 'admin') {
      requests = await InvestorRequest.find()
        .populate('investor', 'name email')
        .populate('project', 'title creator')
        .sort({ createdAt: -1 });
    } else if (req.user.role === 'entrepreneur') {
      const userProjects = await Project.find({ creator: req.user.id }).select('_id');
      const projectIds = userProjects.map(p => p._id);
      requests = await InvestorRequest.find({
        project: { $in: projectIds },
        requestType: 'express-interest',
        status: { $in: ['pending', 'approved'] }
      })
        .populate('investor', 'name email')
        .populate('project', 'title creator')
        .sort({ createdAt: -1 });
    } else {
      requests = await InvestorRequest.find({ investor: req.user.id })
        .populate('investor', 'name email')
        .populate('project', 'title creator shortDescription mvpStatus stage industry fundingAsk evaluationScore')
        .sort({ createdAt: -1 });
    }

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