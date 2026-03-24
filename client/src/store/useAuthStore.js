import { create } from 'zustand';

export const useAuthStore = create((set) => {
    return {
        user: JSON.parse(localStorage.getItem('user')) || null,
        token: localStorage.getItem('token'),
        isLoggedIn: !!localStorage.getItem('token'),

        login: (user, token) => {
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            set({ user, token, isLoggedIn: true });
        },

        logout: () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            set({ user: null, token: null, isLoggedIn: false });
        },

        // update user data after profile changes
        updateUser: (updatedUser) => {
            localStorage.setItem('user', JSON.stringify(updatedUser));
            set({ user: updatedUser });
        }
    };
});