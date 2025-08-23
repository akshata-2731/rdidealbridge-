const express = require('express');
const { createProject, getProjects, getProjectById } = require('../controllers/project-controller');
const { verifyToken } = require('../controllers/user-controller');

const router = express.Router();

// Require login for creating a project
router.post('/projects', verifyToken, createProject);

router.get('/projects', getProjects);
router.get('/projects/:id', getProjectById);

module.exports = router;