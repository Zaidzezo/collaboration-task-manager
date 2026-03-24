import api from './api';

export const getProfile = async () => {
    return await api.get('/users/profile');
};

export const updateProfile = async (data) => {
    return await api.put('/users/profile', data);
};

export const updateAvatar = async (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return await api.put('/users/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

export const updateCoverPhoto = async (file) => {
    const formData = new FormData();
    formData.append('cover', file);
    return await api.put('/users/profile/cover', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};

export const changeEmail = async (data) => {
    return await api.put('/users/profile/email', data);
};

export const changePassword = async (data) => {
    return await api.put('/users/profile/password', data);
};

export const deleteAccount = async (data) => {
    return await api.delete('/users/profile', { data });
};

export const removeAvatar = async () => {
    return await api.delete('/users/profile/avatar');
};

export const removeCoverPhoto = async () => {
    return await api.delete('/users/profile/cover');
};