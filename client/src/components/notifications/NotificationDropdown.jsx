import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotificationStore } from '../../store/useNotificationStore';
import * as notificationService from '../../services/notificationService';

export default function NotificationDropdown({ onClose }) {
    const navigate = useNavigate();
    const notifications = useNotificationStore((state) => state.notifications);
    const markOneAsRead = useNotificationStore((state) => state.markOneAsRead);
    const markAllRead = useNotificationStore((state) => state.markAllRead);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            markAllRead();
        } catch (err) {
            console.log(err);
        }
    };

    const handleNotificationClick = async (notification) => {
        // mark as read
        if (!notification.isRead) {
            try {
                await notificationService.markAsRead(notification._id);
                markOneAsRead(notification._id);
            } catch (err) {
                console.log(err);
            }
        }

        // navigate based on notification type
        switch (notification.type) {
            case 'task_requested':
    if (notification.referenceId) {
        navigate(`/projects/${notification.referenceId}/requests`);
    }
    break;
            case 'task_accepted':
            case 'task_denied':
                // member clicks — nothing to navigate to
                break;
            case 'member_added':
                navigate('/dashboard');
                break;
            case 'member_removed':
                navigate('/dashboard');
                break;
            case 'comment_deleted':
                break;
            default:
                break;
        }

        onClose();
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'comment_deleted': return '🗑️';
            case 'member_added': return '👥';
            case 'member_removed': return '👋';
            case 'task_requested': return '📋';
            case 'task_accepted': return '✅';
            case 'task_denied': return '❌';
            default: return '🔔';
        }
    };

    return (
        <div
            ref={dropdownRef}
            className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-lg border border-gray-100 z-50"
        >
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
                <h3 className="font-bold text-gray-800">Notifications</h3>
                {notifications.some((n) => !n.isRead) && (
                    <button
                        onClick={handleMarkAllAsRead}
                        className="text-xs text-blue-600 hover:underline"
                    >
                        Mark all as read
                    </button>
                )}
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 && (
                    <div className="text-center py-8">
                        <p className="text-gray-400 text-sm">No notifications yet</p>
                    </div>
                )}

                {notifications.map((notification) => (
                    <div
                        key={notification._id}
                        onClick={() => handleNotificationClick(notification)}
                        className={`flex gap-3 px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition ${
                            !notification.isRead ? 'bg-blue-50' : ''
                        }`}
                    >
                        {/* Icon */}
                        <span className="text-lg flex-shrink-0">
                            {getNotificationIcon(notification.type)}
                        </span>

                        {/* Content */}
                        <div className="flex-1">
                            <p className={`text-sm ${!notification.isRead ? 'font-medium text-gray-800' : 'text-gray-600'}`}>
                                {notification.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                                {new Date(notification.createdAt).toLocaleDateString()} at{' '}
                                {new Date(notification.createdAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>

                        {/* Unread dot */}
                        {!notification.isRead && (
                            <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-1" />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}