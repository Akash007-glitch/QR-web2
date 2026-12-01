import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';

const ResetPasswordPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: '',
    });

    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const getPasswordStrength = (password: string): { strength: number; label: string; color: string } => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;

        if (strength <= 2) return { strength, label: 'Weak', color: 'bg-red-500' };
        if (strength <= 3) return { strength, label: 'Medium', color: 'bg-yellow-500' };
        return { strength, label: 'Strong', color: 'bg-green-500' };
    };

    const passwordStrength = getPasswordStrength(formData.newPassword);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!token) {
            setError('Invalid reset token');
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.newPassword.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }

        setIsLoading(true);

        try {
            const response = await authAPI.resetPassword(token, formData.newPassword);
            if (response.success) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setIsLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="min-h-screen bg-stone-900 flex items-center justify-center p-6">
                <div className="w-full max-w-md text-center">
                    <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center text-white text-5xl mb-6 shadow-2xl mx-auto">
                        <i className="fas fa-times"></i>
                    </div>
                    <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Invalid Reset Link</h1>
                    <p className="text-stone-300 mb-8">The password reset link is invalid or has expired.</p>
                    <Link
                        to="/forgot-password"
                        className="inline-block bg-amber-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-amber-500 transition-all"
                    >
                        Request New Reset Link
                    </Link>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-stone-900 flex items-center justify-center p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute -top-20 -left-20 w-96 h-96 bg-green-500 rounded-full blur-[120px]"></div>
                    <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-green-500 rounded-full blur-[120px]"></div>
                </div>

                <div className="w-full max-w-md relative z-10 text-center">
                    <div className="w-24 h-24 bg-green-600 rounded-full flex items-center justify-center text-white text-5xl mb-6 shadow-2xl mx-auto animate-bounce">
                        <i className="fas fa-check"></i>
                    </div>
                    <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Password Reset!</h1>
                    <p className="text-stone-300 text-lg mb-8">
                        Your password has been reset successfully. Redirecting to login...
                    </p>
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                        <div className="flex items-center justify-center space-x-2 text-amber-500">
                            <i className="fas fa-spinner fa-spin"></i>
                            <span className="text-sm font-bold">Redirecting...</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-900 flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute -top-20 -left-20 w-96 h-96 bg-amber-500 rounded-full blur-[120px]"></div>
                <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-amber-500 rounded-full blur-[120px]"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-amber-600 rounded-[2rem] flex items-center justify-center text-white text-3xl mb-4 shadow-2xl mx-auto">
                        <i className="fas fa-lock"></i>
                    </div>
                    <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">Reset Password</h1>
                    <p className="text-stone-400 font-medium">Enter your new password below</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
                    {error && (
                        <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                            <div className="flex items-center space-x-2 text-red-400">
                                <i className="fas fa-exclamation-circle"></i>
                                <p className="text-sm font-medium">{error}</p>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                New Password
                            </label>
                            <input
                                type="password"
                                name="newPassword"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                placeholder="••••••••"
                            />
                            {formData.newPassword && (
                                <div className="mt-2">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-stone-400">Password Strength:</span>
                                        <span className={`text-xs font-bold ${passwordStrength.strength <= 2 ? 'text-red-400' : passwordStrength.strength <= 3 ? 'text-yellow-400' : 'text-green-400'}`}>
                                            {passwordStrength.label}
                                        </span>
                                    </div>
                                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${passwordStrength.color} transition-all duration-300`}
                                            style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-amber-600 text-white py-4 rounded-2xl font-black text-lg tracking-tight hover:bg-amber-500 active:scale-95 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center space-x-2">
                                    <i className="fas fa-spinner fa-spin"></i>
                                    <span>Resetting...</span>
                                </span>
                            ) : (
                                'Reset Password'
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link
                            to="/login"
                            className="text-stone-400 hover:text-white text-sm font-medium transition-colors inline-flex items-center space-x-2"
                        >
                            <i className="fas fa-arrow-left"></i>
                            <span>Back to login</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
