import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

/**
 * Gates its child routes behind Supabase auth. Auth loading is already
 * resolved by AuthenticatedApp in App.jsx before any route renders, so this
 * only needs to check whether a user is present.
 */
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
