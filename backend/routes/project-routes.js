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
const checkSubscription = require('../middleware/checkSubsciption');
const multer = require('multer');

// Configure multer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif'];
    const allowedDocTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    
    if (file.fieldname === 'coverPhoto' && allowedImageTypes.includes(file.mimetype)) {
      cb(null, true);
    } else if (file.fieldname === 'documents' && allowedDocTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type for ${file.fieldname}. Allowed: ${file.fieldname === 'coverPhoto' ? 'JPEG, PNG, GIF' : 'PDF, DOCX'}`), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Apply subscription check to routes that require payment
router.post('/projects', verifyToken, upload.fields([
  { name: 'coverPhoto', maxCount: 1 },
  { name: 'documents', maxCount: 3 }
]), checkSubscription, createProject);
router.post('/admin/projects', verifyToken, upload.fields([
  { name: 'coverPhoto', maxCount: 1 },
  { name: 'documents', maxCount: 3 }
]), checkSubscription, createProject);
router.put('/projects/:id', verifyToken, upload.fields([
  { name: 'coverPhoto', maxCount: 1 },
  { name: 'documents', maxCount: 3 }
]), updateProject);
router.get('/projects', verifyToken, checkSubscription, getProjects);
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