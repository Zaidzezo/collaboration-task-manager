const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const verifyJWT = require('../middleware/auth');
const validateBody = require('../middleware/validate');

router.post('/', verifyJWT, validateBody(['title', 'projectId']), taskController.createTask);
router.get('/', verifyJWT, taskController.getTasks);
router.get('/my-tasks', verifyJWT, taskController.getMyTasks);
router.get('/requests/:projectId', verifyJWT, taskController.getPendingRequests);
router.put('/:id', verifyJWT, taskController.updateTask);
router.delete('/:id', verifyJWT, taskController.deleteTask);
router.put('/:id/assign', verifyJWT, validateBody(['userIds']), taskController.assignTask);
router.put('/:id/approve', verifyJWT, taskController.approveTask);
router.put('/:id/deny', verifyJWT, taskController.denyTask);

module.exports = router;