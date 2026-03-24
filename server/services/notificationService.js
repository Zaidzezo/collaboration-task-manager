const Notification = require('../models/Notification');

// create a new notification
const createNotification = async ({ recipientId, senderId, message, type, referenceId }) => {
    // don't notify yourself
    if (recipientId.toString() === senderId.toString()) return null;

    const notification = new Notification({
        recipientId,
        senderId,
        message,
        type,
        referenceId: referenceId || null
    });

    return await notification.save();
};

// get all notifications for a user
const getNotifications = async (userId) => {
    return await Notification.find({ recipientId: userId })
        .populate('senderId', 'name email')
        .sort({ createdAt: -1 }); // newest first
};

// get unread count for a user
const getUnreadCount = async (userId) => {
    return await Notification.countDocuments({
        recipientId: userId,
        isRead: false
    });
};

// mark one notification as read
const markAsRead = async (notificationId, userId) => {
    return await Notification.findOneAndUpdate(
        { _id: notificationId, recipientId: userId },
        { isRead: true },
        { new: true }
    );
};

// mark all notifications as read
const markAllAsRead = async (userId) => {
    return await Notification.updateMany(
        { recipientId: userId, isRead: false },
        { isRead: true }
    );
};

module.exports = {
    createNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead
};