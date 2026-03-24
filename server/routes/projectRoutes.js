const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const verifyJWT = require('../middleware/auth');
const validateBody = require('../middleware/validate');

router.post('/', verifyJWT, validateBody(['title']), projectController.createProject);
router.get('/', verifyJWT, projectController.getProjects);
router.delete('/:id', verifyJWT, projectController.deleteProject);
router.put('/:id', verifyJWT, validateBody(['title']), projectController.updateProject);

module.exports = router;