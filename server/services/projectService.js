const Project = require('../models/Project');
const ProjectMember = require('../models/ProjectMember');
const AppError = require('../utils/AppError');

const createProject = async (data, userId) => {
    const project = new Project({
        title: data.title,
        description: data.description,
        createdBy: userId
    });
    return await project.save();
};

const getProjects = async (userId) => {
    const memberships = await ProjectMember.find({ userId });
    const memberProjectIds = memberships.map((m) => m.projectId);
    return await Project.find({
        $or: [
            { createdBy: userId },
            { _id: { $in: memberProjectIds } }
        ]
    });
};

const updateProject = async (projectId, data, userId) => {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError('Project not found', 404);
    if (project.createdBy.toString() !== userId) throw new AppError('Not authorized', 403);

    project.title = data.title || project.title;
    project.description = data.description || project.description;

    return await project.save();
};

const deleteProject = async (projectId, userId) => {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError('Project not found', 404);
    if (project.createdBy.toString() !== userId) throw new AppError('Not authorized', 403);
    return await project.deleteOne();
};

module.exports = { createProject, getProjects, deleteProject, updateProject };