const asyncHandler = require('../utils/asyncHandler');
const notificationService = require('../services/notificationService');

// get all notifications for logged in user
const getNotifications = asyncHandler(async (req, res) => {
    const notifications = await notificationService.getNotifications(req.user.id);
    res.status(200).json({ success: true, notifications });
});

// get unread count
const getUnreadCount = asyncHandler(async (req, res) => {
    const count = await notificationService.getUnreadCount(req.user.id);
    res.status(200).json({ success: true, count });
});

// mark one as read
const markAsRead = asyncHandler(async (req, res) => {
    const notification = await notificationService.markAsRead(req.params.id, req.user.id);
    res.status(200).json({ success: true, notification });
});

// mark all as read
const markAllAsRead = asyncHandler(async (req, res) => {
    await notificationService.markAllAsRead(req.user.id);
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
});

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead
};