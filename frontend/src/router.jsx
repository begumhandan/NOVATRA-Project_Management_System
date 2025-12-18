import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProjectLayout from './layouts/ProjectLayout';
import LoginPage from './screens/LoginPage';
import RegisterPage from './screens/RegisterPage';
import DashboardPage from './screens/DashboardPage';
import ProjectsPage from './screens/ProjectsPage';
import ProjectDetailPage from './screens/ProjectDetailPage';
import MembersPage from './screens/MembersPage';
import TasksPage from './screens/TasksPage';
import ActivityPage from './screens/ActivityPage';
import ChatPage from './screens/ChatPage';
import AIPage from './screens/AIPage';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="shimmer w-16 h-16 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Component (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="shimmer w-16 h-16 rounded-full"></div>
      </div>
    );
  }

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: (
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        )
      },
      {
        path: 'register',
        element: (
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        )
      }
    ]
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: 'dashboard',
        element: <DashboardPage />
      },
      {
        path: 'projects',
        element: <ProjectsPage />
      }
    ]
  },
  {
    path: '/project/:projectId',
    element: (
      <ProtectedRoute>
        <ProjectLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ProjectDetailPage />
      },
      {
        path: 'members',
        element: <MembersPage />
      },
      {
        path: 'tasks',
        element: <TasksPage />
      },
      {
        path: 'activity',
        element: <ActivityPage />
      },
      {
        path: 'chat',
        element: <ChatPage />
      },
      {
        path: 'ai',
        element: <AIPage />
      }
    ]
  }
]);
