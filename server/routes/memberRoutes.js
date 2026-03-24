const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');
const verifyJWT = require('../middleware/auth');
const validateBody = require('../middleware/validate');

router.post('/:id/members', verifyJWT, validateBody(['email']), memberController.addMember);
router.delete('/:id/members/:userId', verifyJWT, memberController.removeMember);
router.get('/:id/members', verifyJWT, memberController.getMembers);

module.exports = router;