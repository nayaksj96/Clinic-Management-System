// frontend/src/hooks/useAuth.js
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const useAuth = () => {
    // Initialize state from localStorage or default to false
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        return localStorage.getItem('token') ? true : false;
    });
    const [userRole, setUserRole] = useState(() => {
        return localStorage.getItem('userRole') || null;
    });
    const [userId, setUserId] = useState(() => {
        return localStorage.getItem('userId') || null;
    });

    const navigate = useNavigate();

    // Function to set authentication state upon successful login
    const login = useCallback((token, role, id) => {
        localStorage.setItem('token', token);
        localStorage.setItem('userRole', role);
        localStorage.setItem('userId', id);
        setIsAuthenticated(true);
        setUserRole(role);
        setUserId(id);
    }, []);

    // Function to clear authentication state upon logout
    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userId');
        setIsAuthenticated(false);
        setUserRole(null);
        setUserId(null);
        navigate('/'); // Redirect to login page on logout
    }, [navigate]);

    // Effect to check auth status on component mount (e.g., page refresh)
    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('userRole');
        const id = localStorage.getItem('userId');

        if (token && role && id) {
            // Optional: You might want to validate the token with the backend here
            // to ensure it's still active, but for simplicity, we'll trust localStorage for now.
            setIsAuthenticated(true);
            setUserRole(role);
            setUserId(id);
        } else {
            setIsAuthenticated(false);
            setUserRole(null);
            setUserId(null);
        }
    }, []);

    // Return the state and functions for components to use
    return {
        isAuthenticated,
        userRole,
        userId,
        login,
        logout,
        setIsAuthenticated, // Exposed for direct state manipulation if needed, e.g., in App.jsx
        setUserRole,        // Exposed for direct state manipulation if needed
        setUserId           // Exposed for direct state manipulation if needed
    };
};

export default useAuth;