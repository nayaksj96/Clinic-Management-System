// frontend/src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth'; // Import useAuth hook

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, userRole } = useAuth(); // Get auth state from the hook

  if (!isAuthenticated) {
    // User is not authenticated, redirect to login page
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    // User is authenticated but does not have the allowed role
    // You might want to redirect to a different page or show an access denied message
    console.warn(`Access Denied: User role "${userRole}" not in allowed roles [${allowedRoles.join(', ')}]`);
    return <Navigate to="/dashboard" replace />; // Or to a dedicated unauthorized page
  }

  // User is authenticated and has the allowed role, render the children (the protected page)
  return children;
};

export default ProtectedRoute;