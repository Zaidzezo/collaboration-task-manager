const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/userService');

const getProfile = asyncHandler(async (req, res) => {
    const { user, stats } = await userService.getProfile(req.user.id);
    res.status(200).json({ success: true, user, stats });
});

const updateProfile = asyncHandler(async (req, res) => {
    const user = await userService.updateProfile(req.user.id, req.body);
    res.status(200).json({ success: true, user });
});

const updateAvatar = asyncHandler(async (req, res) => {
    if (!req.file) throw new Error('No file uploaded');
    const avatarPath = `/uploads/${req.file.filename}`;
    const user = await userService.updateAvatar(req.user.id, avatarPath);
    res.status(200).json({ success: true, user });
});

const updateCoverPhoto = asyncHandler(async (req, res) => {
    if (!req.file) throw new Error('No file uploaded');
    const coverPath = `/uploads/${req.file.filename}`;
    const user = await userService.updateCoverPhoto(req.user.id, coverPath);
    res.status(200).json({ success: true, user });
});

const changeEmail = asyncHandler(async (req, res) => {
    const { newEmail, password } = req.body;
    const user = await userService.changeEmail(req.user.id, newEmail, password);
    res.status(200).json({ success: true, user });
});

const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const result = await userService.changePassword(req.user.id, currentPassword, newPassword);
    res.status(200).json({ success: true, message: result.message });
});

const deleteAccount = asyncHandler(async (req, res) => {
    const { password } = req.body;
    const result = await userService.deleteAccount(req.user.id, password);
    res.status(200).json({ success: true, message: result.message });
});

const removeAvatar = asyncHandler(async (req, res) => {
    const user = await userService.removeAvatar(req.user.id);
    res.status(200).json({ success: true, user });
});

const removeCoverPhoto = asyncHandler(async (req, res) => {
    const user = await userService.removeCoverPhoto(req.user.id);
    res.status(200).json({ success: true, user });
});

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