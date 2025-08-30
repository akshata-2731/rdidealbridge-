const express = require('express');
const {
  createProject,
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

const router = express.Router();

router.post('/projects', verifyToken, createProject);
router.get('/projects', getProjects);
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