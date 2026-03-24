const asyncHandler = require('../utils/asyncHandler');
const commentService = require('../services/commentService');
const User = require('../models/User');

const addComment = asyncHandler(async (req, res) => {
    const { content } = req.body;
    const taskId = req.params.id;
    const comment = await commentService.addComment(taskId, content, req.user.id);
    res.status(201).json({ success: true, comment });
});

const getComments = asyncHandler(async (req, res) => {
    const taskId = req.params.id;
    const comments = await commentService.getComments(taskId);
    res.status(200).json({ success: true, comments });
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    // get deleter's name to include in notification
    const deleter = await User.findById(req.user.id).select('name');

    const result = await commentService.deleteComment(
        commentId,
        req.user.id,
        deleter.name
    );

    res.status(200).json({
        success: true,
        message: 'Comment deleted',
        deletedByOwner: result.isDeletedByOwner
    });
});

module.exports = { addComment, getComments, deleteComment };