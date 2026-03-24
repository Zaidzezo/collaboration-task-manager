import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';
import { getTasks, createTask, deleteTask, updateTask, assignTask } from '../services/taskService';
import { getMembers, addMember, removeMember } from '../services/projectService';
import Navbar from '../components/layout/Navbar';

const priorityColors = {
    low: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-700',
};

const statusColors = {
    pending: 'bg-gray-100 text-gray-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
};

export default function ProjectPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const tasks = useTaskStore((state) => state.tasks);
    const setTasks = useTaskStore((state) => state.setTasks);
    const addTask = useTaskStore((state) => state.addTask);
    const removeTask = useTaskStore((state) => state.removeTask);
    const updateTaskInStore = useTaskStore((state) => state.updateTask);
    const loading = useTaskStore((state) => state.loading);
    const setLoading = useTaskStore((state) => state.setLoading);

    const [isOwner, setIsOwner] = useState(false);
    const [members, setMembers] = useState([]);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showEditTaskModal, setShowEditTaskModal] = useState(false);
    const [showMembersPanel, setShowMembersPanel] = useState(false);
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [memberError, setMemberError] = useState(null);
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
    });

    // search and filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                setLoading(true);
                const response = await getTasks(id);
                setTasks(response.data.tasks || []);
            } catch (err) {
                console.log(err);
                setTasks([]);
            } finally {
                setLoading(false);
            }
        };

        const fetchMembersAndCheckOwnership = async () => {
            try {
                const response = await getMembers(id);
                const membersList = response.data.members || [];
                setMembers(membersList);
                const ownerMember = membersList.find((m) => m.projectRole === 'owner');
                setIsOwner(ownerMember?.userId?._id?.toString() === user?._id?.toString());
            } catch (err) {
                console.log(err);
            }
        };

        fetchTasks();
        fetchMembersAndCheckOwnership();
    }, [id]);

    // filtered tasks computation
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const hasActiveFilters = searchQuery || statusFilter !== 'all' || priorityFilter !== 'all';

    const clearFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
        setPriorityFilter('all');
    };

    const fetchMembers = async () => {
        try {
            const response = await getMembers(id);
            setMembers(response.data.members || []);
        } catch (err) {
            console.log(err);
        }
    };

    const handleShowMembers = async () => {
        await fetchMembers();
        setShowMembersPanel(true);
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        setMemberError(null);
        try {
            await addMember(id, newMemberEmail, 'member');
            setNewMemberEmail('');
            await fetchMembers();
        } catch (err) {
            setMemberError(err.response?.data?.message || 'Failed to add member');
        }
    };

    const handleRemoveMember = async (userId) => {
        try {
            await removeMember(id, userId);
            await fetchMembers();
            const response = await getTasks(id);
            setTasks(response.data.tasks || []);
        } catch (err) {
            console.log(err);
        }
    };

    const handleCreate = async () => {
        try {
            const response = await createTask({ ...newTask, projectId: id });
            if (isOwner) {
                addTask(response.data.task);
            } else {
                setShowSuccessPopup(true);
                setTimeout(() => setShowSuccessPopup(false), 3000);
            }
            setNewTask({ title: '', description: '', priority: 'medium', dueDate: '' });
            setShowTaskModal(false);
        } catch (err) {
            console.log(err);
        }
    };

    const handleDelete = async (taskId) => {
        try {
            await deleteTask(taskId);
            removeTask(taskId);
        } catch (err) {
            console.log(err);
        }
    };

    const handleStatusChange = async (taskId, status) => {
        try {
            const response = await updateTask(taskId, { status });
            updateTaskInStore(response.data.task);
        } catch (err) {
            console.log(err);
        }
    };

    const handleEditTask = (task) => {
        setEditingTask({
            ...task,
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().split('T')[0]
                : '',
            selectedUserIds: task.assignedUsers?.map((u) =>
                typeof u === 'object' ? u._id?.toString() : u?.toString()
            ) || []
        });
        setShowEditTaskModal(true);
    };

    const handleToggleAssignedUser = (userId) => {
        setEditingTask((prev) => {
            const already = prev.selectedUserIds.includes(userId);
            return {
                ...prev,
                selectedUserIds: already
                    ? prev.selectedUserIds.filter((id) => id !== userId)
                    : [...prev.selectedUserIds, userId]
            };
        });
    };

    const handleUpdateTask = async () => {
        try {
            await updateTask(editingTask._id, {
                title: editingTask.title,
                description: editingTask.description,
                priority: editingTask.priority,
                status: editingTask.status,
                dueDate: editingTask.dueDate,
            });
            const assignResponse = await assignTask(
                editingTask._id,
                editingTask.selectedUserIds
            );
            updateTaskInStore(assignResponse.data.task);
            setShowEditTaskModal(false);
            setEditingTask(null);
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Project Tasks" showBack={true} backPath="/dashboard">
                <div className="flex gap-3">
                    <button
                        onClick={handleShowMembers}
                        className="bg-gray-100 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-200 transition"
                    >
                        👥 Members
                    </button>
                    {isOwner && (
                        <button
                            onClick={() => navigate(`/projects/${id}/requests`)}
                            className="bg-yellow-500 text-white px-4 py-2 rounded text-sm hover:bg-yellow-600 transition"
                        >
                            📋 Requests
                        </button>
                    )}
                    <button
                        onClick={() => setShowTaskModal(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition"
                    >
                        {isOwner ? '+ New Task' : '+ Request Task'}
                    </button>
                </div>
            </Navbar>

            <div className="max-w-6xl mx-auto px-8 py-8">

                {/* Search and Filter Bar */}
                {!loading && tasks.length > 0 && (
                    <div className="bg-white rounded-xl shadow-sm p-4 mb-6 border border-gray-100">
                        <div className="flex flex-col md:flex-row gap-3">
                            {/* Search */}
                            <div className="flex-1 relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search tasks by title or description..."
                                    className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                />
                            </div>

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-gray-600"
                            >
                                <option value="all">All Statuses</option>
                                <option value="pending">⏳ Pending</option>
                                <option value="in-progress">🔵 In Progress</option>
                                <option value="completed">✅ Completed</option>
                            </select>

                            {/* Priority Filter */}
                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-gray-600"
                            >
                                <option value="all">All Priorities</option>
                                <option value="low">🟢 Low</option>
                                <option value="medium">🟡 Medium</option>
                                <option value="high">🔴 High</option>
                            </select>

                            {/* Clear Filters */}
                            {hasActiveFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="bg-red-50 text-red-500 px-4 py-2 rounded-lg text-sm hover:bg-red-100 transition font-medium whitespace-nowrap"
                                >
                                    ✕ Clear
                                </button>
                            )}
                        </div>

                        {/* Results count */}
                        <p className="text-xs text-gray-400 mt-2">
                            Showing {filteredTasks.length} of {tasks.length} tasks
                            {hasActiveFilters && ' (filtered)'}
                        </p>
                    </div>
                )}

                {/* Loading */}
                {loading && <p className="text-gray-500">Loading tasks...</p>}

                {/* Empty — no tasks at all */}
                {!loading && tasks.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-gray-400 text-lg">No tasks yet</p>
                        <p className="text-gray-400 text-sm mt-1">
                            {isOwner
                                ? 'Click "+ New Task" to get started'
                                : 'Click "+ Request Task" to submit a task request'}
                        </p>
                    </div>
                )}

                {/* Empty — no results from filter */}
                {!loading && tasks.length > 0 && filteredTasks.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-gray-400 text-lg">No tasks match your search</p>
                        <button
                            onClick={clearFilters}
                            className="mt-3 text-blue-600 text-sm hover:underline"
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Tasks Grid */}
                {!loading && filteredTasks.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredTasks.map((task) => (
                            <div
                                key={task._id}
                                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="font-bold text-gray-800">{task.title}</h3>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColors[task.priority]}`}>
                                        {task.priority}
                                    </span>
                                </div>
                                <p className="text-gray-500 text-sm mb-3">
                                    {task.description || 'No description'}
                                </p>
                                {task.dueDate && (
                                    <p className="text-gray-400 text-xs mb-3">
                                        📅 Due: {new Date(task.dueDate).toLocaleDateString()}
                                    </p>
                                )}

                                {/* Assigned Users */}
                                <div className="mb-3">
                                    <p className="text-xs text-gray-400 font-medium mb-1.5">Assigned to:</p>
                                    {task.assignedUsers && task.assignedUsers.length > 0 ? (
                                        <div className="flex flex-wrap gap-1.5">
                                            {task.assignedUsers.map((assignedUser, index) => {
                                                const name = assignedUser?.name || null;
                                                const assignedId = assignedUser?._id || assignedUser;
                                                const isYou = assignedId?.toString() === user?._id?.toString();
                                                return (
                                                    <div
                                                        key={assignedId || index}
                                                        className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 rounded-full px-2.5 py-1"
                                                    >
                                                        <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                            {name?.[0]?.toUpperCase() || '?'}
                                                        </div>
                                                        <span className="text-xs text-blue-700 font-medium">
                                                            {name || 'Unknown'}
                                                            {isYou && <span className="text-blue-400 ml-1">(You)</span>}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-300 italic">No user assigned</p>
                                    )}
                                </div>

                                <div className="flex justify-between items-center mb-3">
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[task.status]}`}>
                                        {task.status}
                                    </span>
                                </div>

                                <select
                                    value={task.status}
                                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                                    className="w-full border border-gray-200 rounded px-2 py-1 text-xs text-gray-600 mb-3 focus:outline-none"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                </select>

                                <div className="flex justify-between items-center">
                                    <button
                                        onClick={() => navigate(`/tasks/${task._id}`)}
                                        className="text-blue-600 text-sm hover:underline"
                                    >
                                        View Comments →
                                    </button>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleEditTask(task)}
                                            className="text-yellow-500 text-sm hover:underline"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(task._id)}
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

            {/* Members Panel */}
            {showMembersPanel && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Project Members</h2>
                        <form onSubmit={handleAddMember} className="mb-6">
                            {memberError && (
                                <p className="text-red-500 text-sm mb-2">{memberError}</p>
                            )}
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    value={newMemberEmail}
                                    onChange={(e) => setNewMemberEmail(e.target.value)}
                                    placeholder="Invite by email..."
                                    className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition"
                                >
                                    Invite
                                </button>
                            </div>
                        </form>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {members.length === 0 && (
                                <p className="text-gray-400 text-sm text-center py-4">No members yet</p>
                            )}
                            {members.map((member) => (
                                <div
                                    key={member._id}
                                    className="flex justify-between items-center bg-gray-50 rounded p-3"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">
                                            {member.userId?.name}
                                            {member.userId?._id?.toString() === user?._id?.toString() && (
                                                <span className="text-gray-400 text-xs ml-1">(You)</span>
                                            )}
                                        </p>
                                        <p className="text-xs text-gray-500">{member.userId?.email}</p>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                                            member.projectRole === 'owner'
                                                ? 'bg-purple-100 text-purple-700'
                                                : 'bg-blue-100 text-blue-700'
                                        }`}>
                                            {member.projectRole}
                                        </span>
                                    </div>
                                    {member.projectRole !== 'owner' && (
                                        <button
                                            onClick={() => handleRemoveMember(member.userId?._id)}
                                            className="text-red-500 text-xs hover:underline"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowMembersPanel(false)}
                            className="w-full mt-4 bg-gray-100 text-gray-700 py-2 rounded font-medium hover:bg-gray-200 transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Create / Request Task Modal */}
            {showTaskModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-gray-800 mb-1">
                            {isOwner ? 'Create New Task' : 'Request a Task'}
                        </h2>
                        {!isOwner && (
                            <p className="text-xs text-gray-400 mb-4">
                                Your request will be sent to the project owner for approval.
                            </p>
                        )}
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Title</label>
                            <input
                                type="text"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Task title"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
                            <textarea
                                value={newTask.description}
                                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Task description"
                                rows={3}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Priority</label>
                            <select
                                value={newTask.priority}
                                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Due Date</label>
                            <input
                                type="date"
                                value={newTask.dueDate}
                                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleCreate}
                                className="flex-1 bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 transition"
                            >
                                {isOwner ? 'Create' : 'Submit Request'}
                            </button>
                            <button
                                onClick={() => setShowTaskModal(false)}
                                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded font-medium hover:bg-gray-200 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Task Modal */}
            {showEditTaskModal && editingTask && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Edit Task</h2>
                                <p className="text-xs text-gray-400 mt-0.5">Update task details and assignments</p>
                            </div>
                            <button
                                onClick={() => {
                                    setShowEditTaskModal(false);
                                    setEditingTask(null);
                                }}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="px-6 py-5 space-y-5">
                            <div>
                                <label className="block text-gray-700 text-sm font-semibold mb-1.5">
                                    Task Title <span className="text-red-400">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={editingTask.title}
                                    onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    placeholder="Enter task title"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-semibold mb-1.5">Description</label>
                                <textarea
                                    value={editingTask.description}
                                    onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                                    placeholder="Describe the task..."
                                    rows={3}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 text-sm font-semibold mb-1.5">Priority</label>
                                    <select
                                        value={editingTask.priority}
                                        onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    >
                                        <option value="low">🟢 Low</option>
                                        <option value="medium">🟡 Medium</option>
                                        <option value="high">🔴 High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-700 text-sm font-semibold mb-1.5">Status</label>
                                    <select
                                        value={editingTask.status}
                                        onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    >
                                        <option value="pending">⏳ Pending</option>
                                        <option value="in-progress">🔵 In Progress</option>
                                        <option value="completed">✅ Completed</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-semibold mb-1.5">Due Date</label>
                                <input
                                    type="date"
                                    value={editingTask.dueDate}
                                    onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                />
                            </div>

                            {/* Assign Members */}
                            <div>
                                <label className="block text-gray-700 text-sm font-semibold mb-1.5">
                                    Assign Members
                                </label>
                                <p className="text-xs text-gray-400 mb-2">
                                    Click to assign or unassign members from this task
                                </p>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {members.length === 0 && (
                                        <p className="text-xs text-gray-400 italic">No members in this project yet</p>
                                    )}
                                    {members.map((member) => {
                                        const memberId = member.userId?._id?.toString();
                                        const isSelected = editingTask.selectedUserIds.includes(memberId);
                                        return (
                                            <div
                                                key={member._id}
                                                onClick={() => handleToggleAssignedUser(memberId)}
                                                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition border ${
                                                    isSelected
                                                        ? 'bg-blue-50 border-blue-200'
                                                        : 'bg-gray-50 border-transparent hover:bg-gray-100'
                                                }`}
                                            >
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${
                                                    isSelected ? 'bg-blue-500' : 'bg-gray-400'
                                                }`}>
                                                    {member.userId?.name?.[0]?.toUpperCase()}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-800">
                                                        {member.userId?.name}
                                                        {memberId === user?._id?.toString() && (
                                                            <span className="text-gray-400 text-xs ml-1">(You)</span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-gray-400">{member.userId?.email}</p>
                                                </div>
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                                    isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                                                }`}>
                                                    {isSelected && <span className="text-white text-xs">✓</span>}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {editingTask.selectedUserIds.length > 0 && (
                                    <p className="text-xs text-blue-600 mt-2">
                                        {editingTask.selectedUserIds.length} member{editingTask.selectedUserIds.length > 1 ? 's' : ''} assigned
                                    </p>
                                )}
                            </div>

                            {/* Preview */}
                            <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-3">
                                <span className="text-xs text-gray-500">Preview:</span>
                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColors[editingTask.priority]}`}>
                                    {editingTask.priority}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[editingTask.status]}`}>
                                    {editingTask.status}
                                </span>
                            </div>
                        </div>
                        <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
                            <button
                                onClick={() => {
                                    setShowEditTaskModal(false);
                                    setEditingTask(null);
                                }}
                                className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-200 transition text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateTask}
                                className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition text-sm"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Popup */}
            {showSuccessPopup && (
                <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm mx-4 pointer-events-auto border border-green-100 animate-bounce-in">
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                                <span className="text-3xl">✅</span>
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 text-center mb-2">Request Submitted!</h3>
                        <p className="text-gray-500 text-sm text-center mb-2">
                            Your task request has been sent to the project owner for approval.
                        </p>
                        <p className="text-gray-400 text-xs text-center mb-6">
                            You'll be notified once it's reviewed.
                        </p>
                        <div className="w-full bg-gray-100 rounded-full h-1 mb-4 overflow-hidden">
                            <div
                                className="bg-green-500 h-1 rounded-full"
                                style={{ animation: 'shrink 3s linear forwards' }}
                            />
                        </div>
                        <button
                            onClick={() => setShowSuccessPopup(false)}
                            className="w-full bg-green-500 text-white py-2.5 rounded-xl font-medium hover:bg-green-600 transition text-sm"
                        >
                            Got it!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}