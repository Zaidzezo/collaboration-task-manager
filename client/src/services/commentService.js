import api from './api';

export const getComments = async (taskId) => {
    return await api.get(`/tasks/${taskId}/comments`);
}

export const addComment = async (taskId, content) => {
    return await api.post(`/tasks/${taskId}/comments`, {content});
}

export const deleteComment = async (taskId, commentId) => {
    return await api.delete(`/tasks/${taskId}/comments/${commentId}`);
};