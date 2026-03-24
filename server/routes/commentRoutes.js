const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const verifyJWT = require('../middleware/auth');
const validateBody = require('../middleware/validate');

router.post('/:id/comments', verifyJWT, validateBody(['content']), commentController.addComment);
router.get('/:id/comments', verifyJWT, commentController.getComments);
router.delete('/:id/comments/:commentId', verifyJWT, commentController.deleteComment);

module.exports = router;