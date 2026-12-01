import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';

const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await authAPI.forgotPassword(email);
            if (response.success) {
                setSuccess(true);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to send reset email');
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-stone-900 flex items-center justify-center p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute -top-20 -left-20 w-96 h-96 bg-green-500 rounded-full blur-[120px]"></div>
                    <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-green-500 rounded-full blur-[120px]"></div>
                </div>

                <div className="w-full max-w-md relative z-10 text-center">
                    <div className="w-24 h-24 bg-green-600 rounded-full flex items-center justify-center text-white text-4xl mb-6 shadow-2xl mx-auto">
                        <i className="fas fa-envelope-open"></i>
                    </div>
                    <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Check Your Email</h1>
                    <p className="text-stone-300 mb-8 text-lg">
                        We've sent password reset instructions to <strong className="text-amber-500">{email}</strong>.
                    </p>
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
                        <p className="text-stone-400 text-sm">
                            <i className="fas fa-info-circle text-amber-500 mr-2"></i>
                            The reset link will expire in 1 hour for security reasons.
                        </p>
                    </div>
                    <Link
                        to="/login"
                        className="inline-block text-stone-400 hover:text-white font-medium transition-colors"
                    >
                        ← Back to login
                    </Link>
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
                        <i className="fas fa-key"></i>
                    </div>
                    <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">Forgot Password?</h1>
                    <p className="text-stone-400 font-medium">No worries, we'll send you reset instructions</p>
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
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                placeholder="your@email.com"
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
                                    <span>Sending...</span>
                                </span>
                            ) : (
                                'Send Reset Instructions'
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

export default ForgotPasswordPage;
