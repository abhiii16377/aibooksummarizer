import { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from '../services/api';

/**
 * Authentication Context
 * Manages user authentication state globally
 */

const AuthContext = createContext();

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initialize auth state from localStorage
    useEffect(() => {
        console.log('[AUTH] Initializing state from storage...');
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setToken(storedToken);
                setUser(parsedUser);
                console.log('[AUTH] Restored session for:', parsedUser.email);
            } catch (error) {
                console.error('[AUTH] Failed to restore session:', error);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }

        setLoading(false);
    }, []);

    // Login function
    const login = async (email, password) => {
        try {
            console.log('[AUTH] Attempting system access for:', email);
            const response = await authAPI.login({ email, password });

            // response is the JSON body { success, message, data: { token, user } }
            const { token: newToken, user: newUser } = response.data;

            if (!newToken || !newUser) {
                throw new Error('Invalid response structure from security server');
            }

            // Store in state immediately
            setToken(newToken);
            setUser(newUser);

            // Store in localStorage
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(newUser));

            console.log('[AUTH] System access granted:', newUser.email);
            return { success: true };
        } catch (error) {
            console.error('[AUTH] Access denied:', error.response?.data?.message || error.message);
            return {
                success: false,
                message: error.response?.data?.message || error.message || 'Access denied by academic security',
            };
        }
    };

    // Register function
    const register = async (name, email, password) => {
        try {
            console.log('[AUTH] Initializing new profile creation for:', email);
            const response = await authAPI.register({ name, email, password });

            const { token: newToken, user: newUser } = response.data;

            if (!newToken || !newUser) {
                throw new Error('Invalid response structure during profile creation');
            }

            // Store in state
            setToken(newToken);
            setUser(newUser);

            // Store in localStorage
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(newUser));

            console.log('[AUTH] New profile synchronized:', newUser.email);
            return { success: true };
        } catch (error) {
            console.error('[AUTH] Profile creation failed:', error.response?.data?.message || error.message);
            return {
                success: false,
                message: error.response?.data?.message || 'Academic profile creation failed',
            };
        }
    };

    // Social Login function
    const socialLogin = async (socialData) => {
        try {
            console.log('[AUTH] Attempting social access via:', socialData.provider);
            const response = await authAPI.socialLogin(socialData);

            const { token: newToken, user: newUser } = response.data;

            if (!newToken || !newUser) {
                throw new Error('Invalid response from social security server');
            }

            setToken(newToken);
            setUser(newUser);
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(newUser));

            console.log('[AUTH] Social access granted:', newUser.email);
            return { success: true };
        } catch (error) {
            console.error('[AUTH] Social access denied:', error.response?.data?.message || error.message);
            return {
                success: false,
                message: error.response?.data?.message || 'Social authentication failed',
            };
        }
    };

    // Logout function
    const logout = () => {
        console.log('[AUTH] Terminating session for:', user?.email);
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    // Check if user is authenticated - Check both state and storage for maximum reliability
    const isAuthenticated = () => {
        const hasToken = token || localStorage.getItem('token');
        const hasUser = user || localStorage.getItem('user');
        return !!hasToken && !!hasUser;
    };

    const value = {
        user,
        token,
        loading,
        login,
        socialLogin,
        register,
        logout,
        isAuthenticated,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
