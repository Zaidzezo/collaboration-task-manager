import api from './api';

export const getNotifications = async () => {
    return await api.get('/notifications');
};

export const getUnreadCount = async () => {
    return await api.get('/notifications/unread');
};

export const markAsRead = async (notificationId) => {
    return await api.put(`/notifications/${notificationId}/read`);
};

export const markAllAsRead = async () => {
    return await api.put('/notifications/read-all');
};