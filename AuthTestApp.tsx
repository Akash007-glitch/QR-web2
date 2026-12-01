import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/auth/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Auth pages
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import VerifyEmailPage from './components/auth/VerifyEmailPage';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage';
import ResetPasswordPage from './components/auth/ResetPasswordPage';
import UserProfilePage from './components/auth/UserProfilePage';

// Simple test dashboard
const TestDashboard: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#fcfbf7] p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-5xl font-black text-stone-900 mb-4 tracking-tighter">
                    🎉 Authentication Working!
                </h1>
                <p className="text-xl text-stone-600 mb-8">
                    You're successfully logged in and viewing a protected route.
                </p>

                <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                    <h2 className="text-2xl font-black text-stone-900 mb-4">Quick Links:</h2>
                    <div className="space-y-3">
                        <a
                            href="/profile"
                            className="block bg-amber-100 hover:bg-amber-200 px-6 py-3 rounded-xl font-bold text-amber-900 transition-colors"
                        >
                            → Go to Profile Page
                        </a>
                        <a
                            href="/login"
                            className="block bg-stone-100 hover:bg-stone-200 px-6 py-3 rounded-xl font-bold text-stone-900 transition-colors"
                            onClick={() => localStorage.clear()}
                        >
                            → Logout & Go to Login
                        </a>
                    </div>
                </div>

                <div className="mt-8 bg-green-50 border border-green-200 rounded-2xl p-6">
                    <h3 className="font-black text-green-900 mb-2">✅ Next Steps:</h3>
                    <ul className="text-sm text-green-800 space-y-1">
                        <li>• Test registration at <code className="bg-green-100 px-2 py-1 rounded">/register</code></li>
                        <li>• Test password reset at <code className="bg-green-100 px-2 py-1 rounded">/forgot-password</code></li>
                        <li>• Update profile at <code className="bg-green-100 px-2 py-1 rounded">/profile</code></li>
                        <li>• Now integrate with your main QR menu app!</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

const AuthTestApp: React.FC = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public routes */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/verify-email" element={<VerifyEmailPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />

                    {/* Protected routes */}
                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <TestDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/profile" element={
                        <ProtectedRoute>
                            <UserProfilePage />
                        </ProtectedRoute>
                    } />

                    {/* Default redirect */}
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
};

export default AuthTestApp;
