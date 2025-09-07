const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/project-controller');
const { verifyToken } = require('../controllers/user-controller');
const checkSubscription = require('../middleware/checkSubsciption'); // Add this import
const multer = require('multer');

// Configure multer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Invalid file type. Only PDF and DOCX are allowed'), false);
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Apply subscription check to routes that require payment
router.post('/projects', verifyToken, upload.array('documents', 3), checkSubscription,createProject);
router.put('/projects/:id', verifyToken, upload.array('documents', 3), updateProject);
router.get('/projects', verifyToken, checkSubscription, getProjects); // For investors viewing projects
router.get('/projects/draft', verifyToken, getDraftProjects);
router.get('/projects/published', verifyToken, getPublishedProjects);
router.get('/projects/:id', verifyToken, getProjectById);
router.put('/projects/:id/publish', verifyToken, publishProject);
router.delete('/projects/:id', verifyToken, deleteProject);
router.get('/users', verifyToken, getUsers);
router.put('/users/:id/role', verifyToken, updateUserRole);
router.put('/users/:id/block', verifyToken, toggleUserBlock);
router.delete('/users/:id', verifyToken, deleteUser);
router.get('/stats', verifyToken, getStats);
router.post('/investor/contact-admin', verifyToken, contactAdmin);
router.get('/investor/requests', verifyToken, getInvestorRequests);
router.put('/investor/requests/:id', verifyToken, updateInvestorRequest);
module.exports = router;