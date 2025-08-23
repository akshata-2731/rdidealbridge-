const express = require('express');
const { createProject, getProjects, getDraftProjects, getProjectById, publishProject } = require('../controllers/project-controller');
const { verifyToken } = require('../controllers/user-controller');

const router = express.Router();

router.post('/projects', verifyToken, createProject);
router.get('/projects', getProjects);
router.get('/projects/draft', verifyToken, getDraftProjects); // Moved before /:id
router.get('/projects/:id', getProjectById);
router.put('/projects/:id/publish', verifyToken, publishProject);

module.exports = router;