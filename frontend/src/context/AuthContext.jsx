import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Check for existing token on mount
        const token = localStorage.getItem('meditrack_token');
        const savedUser = localStorage.getItem('meditrack_user');

        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
            // Optionally verify token with server
            authAPI.getProfile()
                .then((res) => {
                    setUser(res.data);
                    localStorage.setItem('meditrack_user', JSON.stringify(res.data));
                })
                .catch(() => {
                    // Token invalid, clear storage
                    localStorage.removeItem('meditrack_token');
                    localStorage.removeItem('meditrack_user');
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        try {
            setError(null);
            const response = await authAPI.login({ email, password });
            const { token, user: userData } = response.data;

            localStorage.setItem('meditrack_token', token);
            localStorage.setItem('meditrack_user', JSON.stringify(userData));
            setUser(userData);

            return { success: true };
        } catch (err) {
            const message = err.response?.data?.error || 'Login failed';
            setError(message);
            return { success: false, error: message };
        }
    };

    const register = async (email, password, fullName) => {
        try {
            setError(null);
            const response = await authAPI.register({ email, password, fullName });
            const { token, user: userData } = response.data;

            localStorage.setItem('meditrack_token', token);
            localStorage.setItem('meditrack_user', JSON.stringify(userData));
            setUser(userData);

            return { success: true };
        } catch (err) {
            const message = err.response?.data?.error || 'Registration failed';
            setError(message);
            return { success: false, error: message };
        }
    };

    const logout = () => {
        localStorage.removeItem('meditrack_token');
        localStorage.removeItem('meditrack_user');
        setUser(null);
    };

    const value = {
        user,
        loading,
        error,
        login,
        register,
        logout,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
