import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import React from 'react';

function ProtectedRoute() {
  const { loading, isAuthenticated, user } = useAuth();
  const location = useLocation();

  const adminRoutes = ['/employees', '/add-employee', '/tipo-horarios'];
  const isAdminRoute = adminRoutes.includes(location.pathname);

  if (loading) return <h1>Loading...</h1>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (isAdminRoute && user?.role !== 'admin') {
    return <Navigate to="/tasks" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
