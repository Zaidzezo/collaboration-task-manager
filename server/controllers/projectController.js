const asyncHandler = require('../utils/asyncHandler');
const projectService = require('../services/projectService');

const createProject = asyncHandler(async (req, res) => {
    const project = await projectService.createProject(req.body, req.user.id);

    res.status(201).json({success: true, project});
})

const getProjects = asyncHandler(async (req, res) => {
    const projects = await projectService.getProjects(req.user.id);

    res.status(200).json({success: true, projects});
})

const updateProject = asyncHandler(async (req, res) => {
    const project = await projectService.updateProject(req.params.id, req.body, req.user.id);
    res.status(200).json({ success: true, project });
});

const deleteProject = asyncHandler(async (req, res) => {
    await projectService.deleteProject(req.params.id, req.user.id);

    res.status(200).json({success: true, message: 'Project deleted'});
})


module.exports = {
    createProject,
    getProjects,
    deleteProject,
    updateProject
}