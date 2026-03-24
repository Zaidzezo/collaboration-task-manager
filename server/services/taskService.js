const Task = require('../models/Task');
const Project = require('../models/Project');
const ProjectMember = require('../models/ProjectMember');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const notificationService = require('./notificationService');

// ─── Helpers ────────────────────────────────────────────────────────────────

const checkIsProjectOwner = (project, userId) => {
    return project.createdBy.toString() === userId.toString();
};

const getProjectOrFail = async (projectId) => {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError('Project not found', 404);
    return project;
};

const getTaskOrFail = async (taskId) => {
    const task = await Task.findById(taskId);
    if (!task) throw new AppError('Task not found', 404);
    return task;
};

const getUserName = async (userId) => {
    const user = await User.findById(userId).select('name');
    if (!user) throw new AppError('User not found', 404);
    return user.name;
};

// ─── Task Operations ─────────────────────────────────────────────────────────

const createTask = async (data, userId) => {
    const project = await getProjectOrFail(data.projectId);
    const isOwner = checkIsProjectOwner(project, userId);
    const taskStatus = isOwner ? (data.status || 'pending') : 'pending_approval';

    const task = new Task({
        title: data.title,
        description: data.description,
        status: taskStatus,
        priority: data.priority || 'medium',
        dueDate: data.dueDate || null,
        projectId: data.projectId,
        createdBy: userId
    });

    await task.save();

    if (!isOwner) {
        const requesterName = await getUserName(userId);
        await notificationService.createNotification({
            recipientId: project.createdBy,
            senderId: userId,
            message: `${requesterName} requested a new task: "${task.title}"`,
            type: 'task_requested',
            referenceId: project._id
        });
    }

    // return populated task
    return await Task.findById(task._id).populate('assignedUsers', 'name email');
};

const getTasks = async (filters) => {
    return await Task.find({
        ...filters,
        status: { $ne: 'pending_approval' }
    })
    .populate('assignedUsers', 'name email')
    .populate('createdBy', 'name email');
};

const getMyTasks = async (userId) => {
    return await Task.find({
        assignedUsers: userId,
        status: { $ne: 'pending_approval' }
    })
    .populate('assignedUsers', 'name email')
    .populate('projectId', 'title')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });
};

const getPendingRequests = async (projectId, userId) => {
    const project = await getProjectOrFail(projectId);

    if (!checkIsProjectOwner(project, userId)) {
        throw new AppError('Only the project owner can view task requests', 403);
    }

    return await Task.find({ projectId, status: 'pending_approval' })
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
};

const approveTask = async (taskId, userId) => {
    const task = await getTaskOrFail(taskId);
    const project = await getProjectOrFail(task.projectId);

    if (!checkIsProjectOwner(project, userId)) {
        throw new AppError('Only the project owner can approve task requests', 403);
    }

    task.status = 'pending';
    await task.save();

    // notify the member their task was approved
    const approverName = await getUserName(userId);
    await notificationService.createNotification({
        recipientId: task.createdBy,
        senderId: userId,
        message: `Your task "${task.title}" was accepted by ${approverName}`,
        type: 'task_accepted',
        referenceId: task.projectId
    });

    return task;
};

const denyTask = async (taskId, userId) => {
    const task = await Task.findById(taskId).populate('createdBy', 'name');
    if (!task) throw new AppError('Task not found', 404);

    const project = await getProjectOrFail(task.projectId);

    if (!checkIsProjectOwner(project, userId)) {
        throw new AppError('Only the project owner can deny task requests', 403);
    }

    // notify the member before deleting the task
    const denierName = await getUserName(userId);
    await notificationService.createNotification({
        recipientId: task.createdBy._id,
        senderId: userId,
        message: `Your task "${task.title}" was denied by ${denierName}`,
        type: 'task_denied',
        referenceId: null
    });

    await task.deleteOne();

    return { message: 'Task request denied and removed' };
};

const updateTask = async (taskId, data, userId) => {
    const task = await getTaskOrFail(taskId);
    const project = await getProjectOrFail(task.projectId);

    const isCreator = task.createdBy.toString() === userId.toString();
    const isOwner = checkIsProjectOwner(project, userId);

    if (!isCreator && !isOwner) {
        throw new AppError('Not authorized to update this task', 403);
    }

    // automatically set completedAt when status changes to completed
    if (data.status === 'completed') {
        data.completedAt = new Date();
    }

    return await Task.findByIdAndUpdate(taskId, data, { new: true });
};

const deleteTask = async (taskId, userId) => {
    const task = await getTaskOrFail(taskId);
    const project = await getProjectOrFail(task.projectId);

    const isCreator = task.createdBy.toString() === userId.toString();
    const isOwner = checkIsProjectOwner(project, userId);

    if (!isCreator && !isOwner) {
        throw new AppError('Not authorized to delete this task', 403);
    }

    return await task.deleteOne();
};

const assignTask = async (taskId, userIds) => {
    const task = await getTaskOrFail(taskId);
    task.assignedUsers = userIds;
    await task.save();
    // return populated task so frontend gets names not just IDs
    return await Task.findById(task._id).populate('assignedUsers', 'name email');
};

module.exports = {
    createTask,
    getTasks,
    getPendingRequests,
    approveTask,
    denyTask,
    updateTask,
    deleteTask,
    assignTask,
    getMyTasks
};