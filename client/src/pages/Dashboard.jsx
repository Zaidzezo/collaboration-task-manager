import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useProjectStore } from '../store/useProjectStore';
import { getProjects, createProject, deleteProject, updateProject } from '../services/projectService';
import Navbar from '../components/layout/Navbar';

export default function Dashboard() {
    const projects = useProjectStore((state) => state.projects);
    const addProject = useProjectStore((state) => state.addProject);
    const removeProject = useProjectStore((state) => state.removeProject);
    const setProjects = useProjectStore((state) => state.setProjects);
    const updateProjectInStore = useProjectStore((state) => state.updateProject);
    const loading = useProjectStore((state) => state.loading);
    const setLoading = useProjectStore((state) => state.setLoading);
    const navigate = useNavigate();

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '' });
    const [editingProject, setEditingProject] = useState(null);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                setLoading(true);
                const response = await getProjects();
                setProjects(response.data.projects || []);
            } catch (err) {
                console.log(err);
                setProjects([]);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const handleCreate = async () => {
        try {
            const response = await createProject(newProject);
            addProject(response.data.project);
            setNewProject({ title: '', description: '' });
            setShowCreateModal(false);
        } catch (err) {
            console.log(err);
        }
    };

    const handleDelete = async (projectId) => {
        try {
            await deleteProject(projectId);
            removeProject(projectId);
        } catch (err) {
            console.log(err);
        }
    };

    const handleEdit = (project) => {
        setEditingProject({ ...project });
        setShowEditModal(true);
    };

    const handleUpdate = async () => {
        try {
            const response = await updateProject(editingProject._id, {
                title: editingProject.title,
                description: editingProject.description
            });
            updateProjectInStore(response.data.project);
            setShowEditModal(false);
            setEditingProject(null);
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Dashboard">
                <button
                    onClick={() => navigate('/my-tasks')}
                    className="bg-purple-600 text-white px-4 py-2 rounded text-sm hover:bg-purple-700 transition"
                >
                    📋 My Tasks
                </button>
            </Navbar>

            <div className="max-w-6xl mx-auto px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">My Projects</h2>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition"
                    >
                        + New Project
                    </button>
                </div>

                {loading && <p className="text-gray-500">Loading projects...</p>}

                {!loading && projects.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-gray-400 text-lg">No projects yet</p>
                        <p className="text-gray-400 text-sm mt-1">Click "New Project" to get started</p>
                    </div>
                )}

                {!loading && projects.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <div key={project._id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition">
                                <h3 className="font-bold text-gray-800 text-lg mb-2">{project.title}</h3>
                                <p className="text-gray-500 text-sm mb-4">{project.description || 'No description'}</p>
                                <div className="flex justify-between items-center">
                                    <button
                                        onClick={() => navigate(`/projects/${project._id}`)}
                                        className="text-blue-600 text-sm hover:underline"
                                    >
                                        View Tasks →
                                    </button>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleEdit(project)}
                                            className="text-yellow-500 text-sm hover:underline"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(project._id)}
                                            className="text-red-500 text-sm hover:underline"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Project Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Create New Project</h2>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Title</label>
                            <input
                                type="text"
                                value={newProject.title}
                                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Project title"
                            />
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
                            <textarea
                                value={newProject.description}
                                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Project description"
                                rows={3}
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleCreate}
                                className="flex-1 bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 transition"
                            >
                                Create
                            </button>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded font-medium hover:bg-gray-200 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Project Modal */}
            {showEditModal && editingProject && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Edit Project</h2>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Title</label>
                            <input
                                type="text"
                                value={editingProject.title}
                                onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Project title"
                            />
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
                            <textarea
                                value={editingProject.description}
                                onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Project description"
                                rows={3}
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleUpdate}
                                className="flex-1 bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 transition"
                            >
                                Save Changes
                            </button>
                            <button
                                onClick={() => {
                                    setShowEditModal(false);
                                    setEditingProject(null);
                                }}
                                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded font-medium hover:bg-gray-200 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}