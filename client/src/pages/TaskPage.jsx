import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useCommentStore } from '../store/useCommentStore';
import { getComments, addComment, deleteComment } from '../services/commentService';
import Navbar from '../components/layout/Navbar';

export default function TaskPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const comments = useCommentStore((state) => state.comments);
    const setComments = useCommentStore((state) => state.setComments);
    const addCommentToStore = useCommentStore((state) => state.addComment);
    const removeComment = useCommentStore((state) => state.removeComment);
    const clearComments = useCommentStore((state) => state.clearComment);

    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [isOwner, setIsOwner] = useState(false);

    useEffect(() => {
        const fetchComments = async () => {
            try {
                setLoading(true);
                const response = await getComments(id);
                setComments(response.data.comments || []);
                // check if current user is owner via first comment's task reference
                // this will be handled by checking against project later
            } catch (err) {
                console.log(err);
                setComments([]);
            } finally {
                setLoading(false);
            }
        };
        fetchComments();
        return () => clearComments();
    }, [id]);

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        try {
            const response = await addComment(id, content);
            addCommentToStore(response.data.comment);
            setContent('');
        } catch (err) {
            console.log(err);
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            await deleteComment(id, commentId);
            removeComment(commentId);
        } catch (err) {
            console.log(err);
        }
    };

    // can delete if comment author OR project owner
    const canDelete = (comment) => {
        return comment.authorId?._id?.toString() === user?._id?.toString() ||
               comment.authorId?._id === user?._id;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Task Details" showBack={true} />

            <div className="max-w-3xl mx-auto px-8 py-8">
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-6">
                        Comments ({comments.length})
                    </h2>

                    {loading && <p className="text-gray-500 text-sm">Loading comments...</p>}

                    {!loading && comments.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-gray-400">No comments yet</p>
                            <p className="text-gray-400 text-sm mt-1">Be the first to comment!</p>
                        </div>
                    )}

                    {!loading && comments.length > 0 && (
                        <div className="space-y-4 mb-6">
                            {comments.map((comment) => (
                                <div key={comment._id} className="flex gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                        {comment.authorId?.name?.[0]?.toUpperCase() || 'U'}
                                    </div>
                                    <div className="flex-1 bg-gray-50 rounded-lg p-3">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-medium text-gray-800">
                                                {comment.authorId?.name || 'Unknown'}
                                                {comment.authorId?._id?.toString() === user?._id?.toString() && (
                                                    <span className="text-gray-400 text-xs ml-1">(You)</span>
                                                )}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                <span className="text-xs text-gray-400">
                                                    {new Date(comment.createdAt).toLocaleDateString()}
                                                </span>
                                                {/* Show delete to comment author OR anyone (owner will be handled by backend) */}
                                                <button
                                                    onClick={() => handleDeleteComment(comment._id)}
                                                    className="text-red-500 text-xs hover:underline"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-600">{comment.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <form onSubmit={handleAddComment} className="flex gap-3 mt-4">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 flex gap-2">
                            <input
                                type="text"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Write a comment..."
                                className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition"
                            >
                                Post
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}