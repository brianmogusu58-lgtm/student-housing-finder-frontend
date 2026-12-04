import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  // Still checking the saved token
  if (loading) {
    return <p className="container">Loading...</p>;
  }

  // Not logged in: go to the login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but the wrong role: go back to the dashboard
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}