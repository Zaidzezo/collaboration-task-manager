import api from './api';

export const getProjects = async () => {
    return await api.get('/projects');
};

export const createProject = async (projectData) => {
    return await api.post('/projects', projectData);
};

export const updateProject = async (projectId, projectData) => {
    return await api.put(`/projects/${projectId}`, projectData);
};

export const deleteProject = async (projectId) => {
    return await api.delete(`/projects/${projectId}`);
};

export const getMembers = async (projectId) => {
    return await api.get(`/projects/${projectId}/members`);
};

export const addMember = async (projectId, email, role) => {
    return await api.post(`/projects/${projectId}/members`, { email, role });
};

export const removeMember = async (projectId, userId) => {
    return await api.delete(`/projects/${projectId}/members/${userId}`);
};