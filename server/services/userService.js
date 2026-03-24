const User = require('../models/User');
const AppError = require('../utils/AppError');
const { hashPassword, comparePassword } = require('./authService');
const Project = require('../models/Project');
const Task = require('../models/Task');
const ProjectMember = require('../models/ProjectMember');

// get full profile with stats
const getProfile = async (userId) => {
    const user = await User.findById(userId).select('-password');
    if (!user) throw new AppError('User not found', 404);

    // get stats
    const projectsCreated = await Project.countDocuments({ createdBy: userId });
    const tasksCompleted = await Task.countDocuments({
        assignedUsers: userId,
        status: 'completed'
    });
    const tasksAssigned = await Task.countDocuments({
        assignedUsers: userId,
        status: { $ne: 'pending_approval' }
    });
    const projectsMember = await ProjectMember.countDocuments({ userId });

    return {
        user,
        stats: {
            projectsCreated,
            tasksCompleted,
            tasksAssigned,
            projectsMember
        }
    };
};

// update profile info
const updateProfile = async (userId, data) => {
    const allowedFields = [
        'name', 'bio', 'location', 'city', 'website',
        'phone', 'phoneCode', 'showPhone', 'jobTitle', 'department'
    ];

    const updateData = {};
    allowedFields.forEach((field) => {
        if (data[field] !== undefined) {
            updateData[field] = data[field];
        }
    });

    const user = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true }
    ).select('-password');

    if (!user) throw new AppError('User not found', 404);
    return user;
};

// update avatar
const updateAvatar = async (userId, avatarPath) => {
    const user = await User.findByIdAndUpdate(
        userId,
        { avatar: avatarPath },
        { new: true }
    ).select('-password');
    if (!user) throw new AppError('User not found', 404);
    return user;
};

// update cover photo
const updateCoverPhoto = async (userId, coverPath) => {
    const user = await User.findByIdAndUpdate(
        userId,
        { coverPhoto: coverPath },
        { new: true }
    ).select('-password');
    if (!user) throw new AppError('User not found', 404);
    return user;
};

// change email
const changeEmail = async (userId, newEmail, password) => {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);

    // verify password before changing email
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) throw new AppError('Incorrect password', 401);

    // check if email already taken
    const emailExists = await User.findOne({ email: newEmail });
    if (emailExists) throw new AppError('Email already in use', 400);

    user.email = newEmail;
    await user.save();

    return await User.findById(userId).select('-password');
};

// change password
const changePassword = async (userId, currentPassword, newPassword) => {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);

    // verify current password
    const isMatch = await comparePassword(currentPassword, user.password);
    if (!isMatch) throw new AppError('Current password is incorrect', 401);

    if (newPassword.length < 6) {
        throw new AppError('New password must be at least 6 characters', 400);
    }

    user.password = await hashPassword(newPassword);
    await user.save();

    return { message: 'Password changed successfully' };
};

// delete account
const deleteAccount = async (userId, password) => {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);

    // verify password before deleting
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) throw new AppError('Incorrect password', 401);

    // clean up all user data
    await Project.deleteMany({ createdBy: userId });
    await Task.deleteMany({ createdBy: userId });
    await ProjectMember.deleteMany({ userId });
    await user.deleteOne();

    return { message: 'Account deleted successfully' };
};

const removeAvatar = async (userId) => {
    const user = await User.findByIdAndUpdate(
        userId,
        { avatar: null },
        { new: true }
    ).select('-password');
    if (!user) throw new AppError('User not found', 404);
    return user;
};

const removeCoverPhoto = async (userId) => {
    const user = await User.findByIdAndUpdate(
        userId,
        { coverPhoto: null },
        { new: true }
    ).select('-password');
    if (!user) throw new AppError('User not found', 404);
    return user;
};

module.exports = {
    getProfile,
    updateProfile,
    updateAvatar,
    updateCoverPhoto,
    removeAvatar,
    removeCoverPhoto,
    changeEmail,
    changePassword,
    deleteAccount
};