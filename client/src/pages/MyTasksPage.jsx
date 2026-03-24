import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { getMyTasks, updateTask } from '../services/taskService';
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

export default function MyTasksPage() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('all');

    useEffect(() => {
        const fetchMyTasks = async () => {
            try {
                setLoading(true);
                const response = await getMyTasks();
                setTasks(response.data.tasks || []);
            } catch (err) {
                console.log(err);
                setTasks([]);
            } finally {
                setLoading(false);
            }
        };
        fetchMyTasks();
    }, []);

    const handleStatusChange = async (taskId, status) => {
        try {
            const response = await updateTask(taskId, { status });
            setTasks((prev) =>
                prev.map((t) => t._id === taskId ? response.data.task : t)
            );
        } catch (err) {
            console.log(err);
        }
    };

    // combined filter — status + search + priority
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filter === 'all' || task.status === filter;
        const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const hasActiveFilters = searchQuery || filter !== 'all' || priorityFilter !== 'all';

    const clearFilters = () => {
        setSearchQuery('');
        setFilter('all');
        setPriorityFilter('all');
    };

    // counts for summary cards
    const counts = {
        all: tasks.length,
        pending: tasks.filter((t) => t.status === 'pending').length,
        'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
        completed: tasks.filter((t) => t.status === 'completed').length,
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="My Tasks" />

            <div className="max-w-6xl mx-auto px-8 py-8">

                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
                    <p className="text-gray-500 text-sm mt-1">
                        All tasks assigned to you across all projects
                    </p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'All Tasks', key: 'all', color: 'bg-gray-800', textColor: 'text-white' },
                        { label: 'Pending', key: 'pending', color: 'bg-gray-100', textColor: 'text-gray-700' },
                        { label: 'In Progress', key: 'in-progress', color: 'bg-blue-500', textColor: 'text-white' },
                        { label: 'Completed', key: 'completed', color: 'bg-green-500', textColor: 'text-white' },
                    ].map((item) => (
                        <button
                            key={item.key}
                            onClick={() => setFilter(item.key)}
                            className={`${item.color} ${item.textColor} rounded-xl p-4 text-left transition hover:opacity-90 ${
                                filter === item.key ? 'ring-2 ring-offset-2 ring-blue-400' : ''
                            }`}
                        >
                            <p className="text-3xl font-bold">{counts[item.key]}</p>
                            <p className="text-sm opacity-80 mt-1">{item.label}</p>
                        </button>
                    ))}
                </div>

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
                                    placeholder="Search your tasks..."
                                    className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                />
                            </div>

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

                            {/* Clear */}
                            {hasActiveFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="bg-red-50 text-red-500 px-4 py-2 rounded-lg text-sm hover:bg-red-100 transition font-medium whitespace-nowrap"
                                >
                                    ✕ Clear
                                </button>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                            Showing {filteredTasks.length} of {tasks.length} tasks
                            {hasActiveFilters && ' (filtered)'}
                        </p>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="text-center py-16">
                        <p className="text-gray-400">Loading your tasks...</p>
                    </div>
                )}

                {/* Empty — no tasks at all */}
                {!loading && tasks.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
                        <div className="text-5xl mb-4">🎉</div>
                        <p className="text-gray-600 font-medium text-lg">No tasks assigned to you yet</p>
                        <p className="text-gray-400 text-sm mt-1">
                            When someone assigns a task to you it will appear here
                        </p>
                    </div>
                )}

                {/* Empty — no results from filter */}
                {!loading && tasks.length > 0 && filteredTasks.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
                        <div className="text-5xl mb-4">🔍</div>
                        <p className="text-gray-600 font-medium text-lg">No tasks match your search</p>
                        <button
                            onClick={clearFilters}
                            className="mt-4 text-blue-600 text-sm hover:underline"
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
                                className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition border border-gray-50"
                            >
                                {/* Project Badge */}
                                <div className="mb-3">
                                    <span
                                        onClick={() => navigate(`/projects/${task.projectId?._id}`)}
                                        className="text-xs bg-purple-50 text-purple-600 px-2 py-1 rounded-full font-medium cursor-pointer hover:bg-purple-100 transition"
                                    >
                                        📁 {task.projectId?.title || 'Unknown Project'}
                                    </span>
                                </div>

                                {/* Task Header */}
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-gray-800 text-base leading-snug">
                                        {task.title}
                                    </h3>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ml-2 flex-shrink-0 ${priorityColors[task.priority]}`}>
                                        {task.priority}
                                    </span>
                                </div>

                                {/* Description */}
                                <p className="text-gray-500 text-sm mb-3">
                                    {task.description || 'No description'}
                                </p>

                                {/* Due Date */}
                                {task.dueDate && (
                                    <p className={`text-xs mb-3 flex items-center gap-1 ${
                                        new Date(task.dueDate) < new Date() && task.status !== 'completed'
                                            ? 'text-red-500 font-medium'
                                            : 'text-gray-400'
                                    }`}>
                                        📅 Due: {new Date(task.dueDate).toLocaleDateString()}
                                        {new Date(task.dueDate) < new Date() && task.status !== 'completed' && (
                                            <span className="bg-red-100 text-red-500 px-1.5 py-0.5 rounded text-xs ml-1">
                                                Overdue
                                            </span>
                                        )}
                                    </p>
                                )}

                                {/* Assigned Users */}
                                {task.assignedUsers && task.assignedUsers.length > 0 && (
                                    <div className="mb-3">
                                        <p className="text-xs text-gray-400 mb-1">Assigned to:</p>
                                        <div className="flex flex-wrap gap-1">
                                            {task.assignedUsers.map((assignedUser) => {
                                                const name = assignedUser?.name || 'Unknown';
                                                const isYou = assignedUser?._id?.toString() === user?._id?.toString();
                                                return (
                                                    <span
                                                        key={assignedUser._id}
                                                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                                            isYou
                                                                ? 'bg-blue-100 text-blue-700'
                                                                : 'bg-gray-100 text-gray-600'
                                                        }`}
                                                    >
                                                        {name}{isYou && ' (You)'}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Status Badge */}
                                <div className="mb-3">
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[task.status]}`}>
                                        {task.status}
                                    </span>
                                </div>

                                {/* Status Changer */}
                                <select
                                    value={task.status}
                                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-600 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                >
                                    <option value="pending">⏳ Pending</option>
                                    <option value="in-progress">🔵 In Progress</option>
                                    <option value="completed">✅ Completed</option>
                                </select>

                                {/* View Comments */}
                                <button
                                    onClick={() => navigate(`/tasks/${task._id}`)}
                                    className="text-blue-600 text-sm hover:underline"
                                >
                                    View Comments →
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}