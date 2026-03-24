const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const notificationService = require('./notificationService');

const addComment = async (taskId, content, userId) => {
    const comment = new Comment({ taskId, content, authorId: userId });
    await comment.save();
    return await Comment.findById(comment._id).populate('authorId', 'name email');
};

const getComments = async (taskId) => {
    return await Comment.find({ taskId }).populate('authorId', 'name email');
};

const deleteComment = async (commentId, deleterId, deleterName) => {
    const comment = await Comment.findById(commentId).populate('authorId', 'name');
    if (!comment) throw new AppError('Comment not found', 404);

    const task = await Task.findById(comment.taskId);
    if (!task) throw new AppError('Task not found', 404);

    const project = await Project.findById(task.projectId);
    if (!project) throw new AppError('Project not found', 404);

    const isCommentAuthor = comment.authorId._id.toString() === deleterId;
    const isProjectOwner = project.createdBy.toString() === deleterId;

    if (!isCommentAuthor && !isProjectOwner) {
        throw new AppError('Not authorized', 403);
    }

    await comment.deleteOne();

    // send notification if comment was deleted by someone other than the author
    if (!isCommentAuthor) {
        await notificationService.createNotification({
            recipientId: comment.authorId._id,
            senderId: deleterId,
            message: `Your comment was deleted by ${deleterName}`,
            type: 'comment_deleted',
            referenceId: task._id
        });
    }

    return {
        comment,
        deletedBy: deleterId,
        isDeletedByOwner: isProjectOwner && !isCommentAuthor
    };
};

module.exports = { addComment, getComments, deleteComment };