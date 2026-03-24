import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { getPendingRequests, approveTask, denyTask } from '../services/taskService';
import Navbar from '../components/layout/Navbar';

const priorityColors = {
    low: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-700',
};

export default function TaskRequestsPage() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                setLoading(true);
                const response = await getPendingRequests(projectId);
                setRequests(response.data.tasks || []);
            } catch (err) {
                console.log(err);
                setRequests([]);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, [projectId]);

    const handleApprove = async (taskId) => {
        try {
            setProcessingId(taskId);
            await approveTask(taskId);
            setRequests((prev) => prev.filter((r) => r._id !== taskId));
        } catch (err) {
            console.log(err);
        } finally {
            setProcessingId(null);
        }
    };

    const handleDeny = async (taskId) => {
        try {
            setProcessingId(taskId);
            await denyTask(taskId);
            setRequests((prev) => prev.filter((r) => r._id !== taskId));
        } catch (err) {
            console.log(err);
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Task Requests" showBack={true} backPath={`/projects/${projectId}`} />

            <div className="max-w-4xl mx-auto px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">Pending Task Requests</h2>
                    <p className="text-gray-500 text-sm mt-1">
                        Review and approve or deny task requests from your team members.
                    </p>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-16">
                        <p className="text-gray-400">Loading requests...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && requests.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
                        <div className="text-5xl mb-4">✅</div>
                        <p className="text-gray-600 font-medium text-lg">All caught up!</p>
                        <p className="text-gray-400 text-sm mt-1">No pending task requests at the moment.</p>
                        <button
                            onClick={() => navigate(`/projects/${projectId}`)}
                            className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
                        >
                            Back to Project
                        </button>
                    </div>
                )}

                {/* Requests List */}
                {!loading && requests.length > 0 && (
                    <div className="space-y-4">
                        {requests.map((request) => (
                            <div
                                key={request._id}
                                className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition"
                            >
                                {/* Request Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        {/* Requester Avatar */}
                                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                            {request.createdBy?.name?.[0]?.toUpperCase() || 'U'}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">
                                                {request.createdBy?.name}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {request.createdBy?.email}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        {new Date(request.createdAt).toLocaleDateString()} at{' '}
                                        {new Date(request.createdAt).toLocaleTimeString([], {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </span>
                                </div>

                                {/* Task Details */}
                                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-gray-800 text-lg">
                                            {request.title}
                                        </h3>
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColors[request.priority]}`}>
                                            {request.priority}
                                        </span>
                                    </div>

                                    {request.description && (
                                        <p className="text-gray-500 text-sm mb-3">
                                            {request.description}
                                        </p>
                                    )}

                                    {request.dueDate && (
                                        <div className="flex items-center gap-1 text-gray-400 text-xs">
                                            <span>📅</span>
                                            <span>Due: {new Date(request.dueDate).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleApprove(request._id)}
                                        disabled={processingId === request._id}
                                        className="flex-1 bg-green-500 text-white py-2.5 rounded-xl font-medium hover:bg-green-600 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {processingId === request._id ? 'Processing...' : '✅ Accept'}
                                    </button>
                                    <button
                                        onClick={() => handleDeny(request._id)}
                                        disabled={processingId === request._id}
                                        className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-medium hover:bg-red-600 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {processingId === request._id ? 'Processing...' : '❌ Deny'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}