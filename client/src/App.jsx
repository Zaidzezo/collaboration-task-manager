import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProjectPage from './pages/ProjectPage';
import TaskPage from './pages/TaskPage';
import TaskRequestsPage from './pages/TaskRequestsPage';
import MyTasksPage from './pages/MyTasksPage';
import ProfilePage from './pages/ProfilePage';

const ProtectedRoute = ({ children }) => {
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    if (!isLoggedIn) return <Navigate to="/login" replace />;
    return children;
};

const App = () => {
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to={isLoggedIn ? '/dashboard' : '/login'} replace />} />
                <Route path="/login" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login />} />
                <Route path="/register" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Register />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/projects/:id" element={<ProtectedRoute><ProjectPage /></ProtectedRoute>} />
                <Route path="/tasks/:id" element={<ProtectedRoute><TaskPage /></ProtectedRoute>} />
                <Route path="/projects/:projectId/requests" element={<ProtectedRoute><TaskRequestsPage /></ProtectedRoute>} />
                <Route path="/my-tasks" element={<ProtectedRoute><MyTasksPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;