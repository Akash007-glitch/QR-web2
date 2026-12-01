import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, userAPI } from '../../services/api';

interface User {
    id: string;
    email: string;
    name: string;
    phone?: string;
    subscription_plan: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<void>;
    refreshUser: () => Promise<void>;
}

interface RegisterData {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize - check for existing auth
    useEffect(() => {
        const initAuth = async () => {
            try {
                const storedUser = localStorage.getItem('user');
                const storedToken = localStorage.getItem('accessToken');

                if (storedUser && storedToken) {
                    // Verify token is still valid by fetching profile
                    const response = await userAPI.getProfile();
                    if (response.success) {
                        setUser(response.user);
                    } else {
                        // Token invalid, clear storage
                        localStorage.removeItem('user');
                        localStorage.removeItem('accessToken');
                    }
                }
            } catch (error) {
                // Token likely expired or invalid
                localStorage.removeItem('user');
                localStorage.removeItem('accessToken');
            } finally {
                setIsLoading(false);
            }
        };

        initAuth();
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const response = await authAPI.login({ email, password });
            if (response.success) {
                setUser(response.user);
            } else {
                throw new Error(response.message || 'Login failed');
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Login failed');
        }
    };

    const register = async (data: RegisterData) => {
        try {
            const response = await authAPI.register(data);
            if (!response.success) {
                throw new Error(response.message || 'Registration failed');
            }
            // Don't set user yet - they need to verify email first
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Registration failed');
        }
    };

    const loginWithGoogle = async () => {
        try {
            // Dynamic import to avoid errors if firebase isn't installed yet
            const { auth, googleProvider } = await import('../../firebase/config');
            const { signInWithPopup } = await import('firebase/auth');

            // Sign in with Google popup
            const result = await signInWithPopup(auth, googleProvider);

            // Get the Google ID token
            const idToken = await result.user.getIdToken();

            // Send to backend for verification and user creation
            const response = await authAPI.googleLogin(idToken);

            if (response.success) {
                setUser(response.user);
            } else {
                throw new Error(response.message || 'Google login failed');
            }
        } catch (error: any) {
            // Handle specific Firebase errors
            if (error.code === 'auth/popup-closed-by-user') {
                throw new Error('Sign-in cancelled');
            } else if (error.code === 'auth/popup-blocked') {
                throw new Error('Popup was blocked. Please allow popups for this site.');
            }
            throw new Error(error.response?.data?.message || error.message || 'Google login failed');
        }
    };

    const logout = async () => {
        try {
            await authAPI.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
        }
    };

    const updateProfile = async (data: Partial<User>) => {
        try {
            const response = await userAPI.updateProfile(data);
            if (response.success) {
                setUser(response.user);
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to update profile');
        }
    };

    const refreshUser = async () => {
        try {
            const response = await userAPI.getProfile();
            if (response.success) {
                setUser(response.user);
            }
        } catch (error) {
            console.error('Failed to refresh user:', error);
        }
    };

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        loginWithGoogle,
        register,
        logout,
        updateProfile,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
