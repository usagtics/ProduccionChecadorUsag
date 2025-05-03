import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import React from 'react';

function ProtectedRoute() {
  const { loading, isAuthenticated, user } = useAuth();
  const location = useLocation();

  const adminRoutes = ['/employees', '/add-employee', '/tipo-horarios'];
  const checadasRoute = '/checadas';

  const isAdminRoute = adminRoutes.includes(location.pathname);
  const isChecadasRoute = location.pathname === checadasRoute;

  // Función de redirección para usuarios no autorizados
  const redirectIfNotAllowed = (condition, redirectTo) => {
    if (condition) {
      return <Navigate to={redirectTo} replace />;
    }
  };

  if (loading) return <h1>Loading...</h1>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const redirectToTasks = redirectIfNotAllowed(isAdminRoute && user?.role !== 'admin', '/tasks');
  
  const redirectToTasksIfAdmin = redirectIfNotAllowed(isChecadasRoute && user?.role === 'admin', '/tasks');

  if (redirectToTasks) return redirectToTasks;
  if (redirectToTasksIfAdmin) return redirectToTasksIfAdmin;

  return <Outlet />;
}

export default ProtectedRoute;
