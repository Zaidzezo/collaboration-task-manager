const asyncHandler = require('../utils/asyncHandler');
const taskService = require('../services/taskService');

const createTask = asyncHandler(async (req, res) => {
    const task = await taskService.createTask(req.body, req.user.id);
    res.status(201).json({ success: true, task });
});

const getTasks = asyncHandler(async (req, res) => {
    const tasks = await taskService.getTasks(req.query);
    res.status(200).json({ success: true, tasks });
});

const getMyTasks = asyncHandler(async (req, res) => {
    const tasks = await taskService.getMyTasks(req.user.id);
    res.status(200).json({ success: true, tasks });
});

const getPendingRequests = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const tasks = await taskService.getPendingRequests(projectId, req.user.id);
    res.status(200).json({ success: true, tasks });
});

const approveTask = asyncHandler(async (req, res) => {
    const task = await taskService.approveTask(req.params.id, req.user.id);
    res.status(200).json({ success: true, task });
});

const denyTask = asyncHandler(async (req, res) => {
    const result = await taskService.denyTask(req.params.id, req.user.id);
    res.status(200).json({ success: true, message: result.message });
});

const updateTask = asyncHandler(async (req, res) => {
    const task = await taskService.updateTask(req.params.id, req.body, req.user.id);
    res.status(200).json({ success: true, task });
});

const deleteTask = asyncHandler(async (req, res) => {
    await taskService.deleteTask(req.params.id, req.user.id);
    res.status(200).json({ success: true, message: 'Task deleted' });
});

const assignTask = asyncHandler(async (req, res) => {
    const { userIds } = req.body;
    const task = await taskService.assignTask(req.params.id, userIds);
    res.status(200).json({ success: true, task });
});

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