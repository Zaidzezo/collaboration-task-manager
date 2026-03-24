import api from './api';

export const getTasks = async (projectId) => {
    return await api.get(`/tasks?projectId=${projectId}`);
};

export const getMyTasks = async () => {
    return await api.get('/tasks/my-tasks');
};

export const createTask = async (taskData) => {
    return await api.post('/tasks', taskData);
};

export const updateTask = async (taskId, taskData) => {
    return await api.put(`/tasks/${taskId}`, taskData);
};

export const deleteTask = async (taskId) => {
    return await api.delete(`/tasks/${taskId}`);
};

export const assignTask = async (taskId, userIds) => {
    return await api.put(`/tasks/${taskId}/assign`, { userIds });
};

export const getPendingRequests = async (projectId) => {
    return await api.get(`/tasks/requests/${projectId}`);
};

export const approveTask = async (taskId) => {
    return await api.put(`/tasks/${taskId}/approve`);
};

export const denyTask = async (taskId) => {
    return await api.put(`/tasks/${taskId}/deny`);
};