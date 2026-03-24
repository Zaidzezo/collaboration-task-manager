const ProjectMember = require('../models/ProjectMember');
const User = require('../models/User');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const notificationService = require('./notificationService');
const Task = require('../models/Task');

const addMember = async (projectId, email, role, addedById) => {
    const user = await User.findOne({ email });
    if (!user) throw new AppError('User not found', 404);

    const project = await Project.findById(projectId);
    if (!project) throw new AppError('Project not found', 404);

    const member = new ProjectMember({
        projectId,
        userId: user._id,
        projectRole: role
    });
    await member.save();

    // notify the added user
    const adder = await User.findById(addedById).select('name');
    await notificationService.createNotification({
        recipientId: user._id,
        senderId: addedById,
        message: `You were added to project "${project.title}" by ${adder.name}`,
        type: 'member_added',
        referenceId: projectId
    });

    return member;
};

const removeMember = async (projectId, userId, removedById) => {
    const member = await ProjectMember.findOneAndDelete({ projectId, userId });
    if (!member) throw new AppError('Member not found', 404);

    const project = await Project.findById(projectId);
    const remover = await User.findById(removedById).select('name');

    // remove user from all tasks in this project
    await Task.updateMany(
        { projectId, assignedUsers: userId },
        { $pull: { assignedUsers: userId } }
    );

    // notify the removed user
    await notificationService.createNotification({
        recipientId: userId,
        senderId: removedById,
        message: `You were removed from project "${project.title}" by ${remover.name}`,
        type: 'member_removed',
        referenceId: projectId
    });

    return member;
};

const checkProjectRole = async (projectId, userId) => {
    const member = await ProjectMember.findOne({ projectId, userId });
    if (!member) return null;
    return member.projectRole;
};

const getMembers = async (projectId) => {
    const Project = require('../models/Project');
    const project = await Project.findById(projectId).populate('createdBy', 'name email');
    const members = await ProjectMember.find({ projectId }).populate('userId', 'name email');

    const owner = {
        _id: 'owner',
        userId: project.createdBy,
        projectRole: 'owner'
    };

    return [owner, ...members];
};

module.exports = { addMember, removeMember, checkProjectRole, getMembers };