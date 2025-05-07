import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import React from 'react';

function ProtectedRoute() {
  const { loading, isAuthenticated, user } = useAuth();
  const location = useLocation();

  const isAdmin = user?.role === 'admin';

  if (loading) return <h1>Loading...</h1>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (isAdmin && location.pathname === '/tasks') {
    return <Navigate to="/employees" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
