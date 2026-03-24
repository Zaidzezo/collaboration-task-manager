import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import * as notificationService from '../../services/notificationService';
import NotificationDropdown from '../notifications/NotificationDropdown';

export default function Navbar({ title, showBack, backPath, children }) {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const unreadCount = useNotificationStore((state) => state.unreadCount);
    const setNotifications = useNotificationStore((state) => state.setNotifications);
    const setUnreadCount = useNotificationStore((state) => state.setUnreadCount);
    const [showDropdown, setShowDropdown] = useState(false);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const [notifResponse, countResponse] = await Promise.all([
                    notificationService.getNotifications(),
                    notificationService.getUnreadCount()
                ]);
                setNotifications(notifResponse.data.notifications || []);
                setUnreadCount(countResponse.data.count || 0);
            } catch (err) {
                console.log(err);
            }
        };
        fetchNotifications();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
            {/* Left side */}
            <div className="flex items-center gap-4">
                {showBack && (
                    <button
                        onClick={() => navigate(backPath || -1)}
                        className="text-gray-500 hover:text-gray-700 text-sm"
                    >
                        ← Back
                    </button>
                )}
                <h1
                    onClick={() => navigate('/dashboard')}
                    className="text-xl font-bold text-blue-600 cursor-pointer"
                >
                    TaskManager
                </h1>
                {title && (
                    <span className="text-gray-400 text-sm">/ {title}</span>
                )}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-4">
                {/* Extra buttons passed from parent page */}
                {children}

                <span className="text-sm text-gray-600">Welcome, {user?.name}</span>

                {/* Profile Link */}
                <div
                    onClick={() => navigate('/profile')}
                    className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold cursor-pointer hover:bg-blue-700 transition flex-shrink-0"
                >
                    {user?.avatar ? (
                        <img
                            src={`http://localhost:5000${user.avatar}`}
                            alt="avatar"
                            className="w-full h-full rounded-full object-cover"
                        />
                    ) : (
                        user?.name?.[0]?.toUpperCase()
                    )}
                </div>

                {/* Notification Bell */}
                <div className="relative">
                    <button
                        onClick={() => setShowDropdown(!showDropdown)}
                        className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition"
                    >
                        🔔
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {showDropdown && (
                        <NotificationDropdown onClose={() => setShowDropdown(false)} />
                    )}
                </div>

                <button
                    onClick={handleLogout}
                    className="bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600 transition"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}