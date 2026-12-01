import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';

const VerifyEmailPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const verifyEmail = async () => {
            if (!token) {
                setStatus('error');
                setMessage('No verification token provided');
                return;
            }

            try {
                const response = await authAPI.verifyEmail(token);
                if (response.success) {
                    setStatus('success');
                    setMessage('Email verified successfully! Redirecting to dashboard...');
                    // Redirect after 3 seconds
                    setTimeout(() => {
                        navigate('/dashboard');
                    }, 3000);
                } else {
                    setStatus('error');
                    setMessage(response.message || 'Verification failed');
                }
            } catch (error: any) {
                setStatus('error');
                const errorMessage = error.response?.data?.message || error.message || 'Verification failed';
                setMessage(errorMessage);
            }
        };

        verifyEmail();
    }, [token, navigate]);

    return (
        <div className="min-h-screen bg-stone-900 flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className={`absolute -top-20 -left-20 w-96 h-96 rounded-full blur-[120px] ${status === 'success' ? 'bg-green-500' : status === 'error' ? 'bg-red-500' : 'bg-amber-500'
                    }`}></div>
                <div className={`absolute -bottom-20 -right-20 w-96 h-96 rounded-full blur-[120px] ${status === 'success' ? 'bg-green-500' : status === 'error' ? 'bg-red-500' : 'bg-amber-500'
                    }`}></div>
            </div>

            <div className="w-full max-w-md relative z-10 text-center">
                {status === 'verifying' && (
                    <>
                        <div className="w-24 h-24 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                        <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Verifying Email...</h1>
                        <p className="text-stone-300 text-lg">Please wait while we verify your email address.</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="w-24 h-24 bg-green-600 rounded-full flex items-center justify-center text-white text-5xl mb-6 shadow-2xl mx-auto animate-bounce">
                            <i className="fas fa-check"></i>
                        </div>
                        <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Email Verified!</h1>
                        <p className="text-stone-300 text-lg mb-8">{message}</p>
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                            <div className="flex items-center justify-center space-x-2 text-amber-500 mb-2">
                                <i className="fas fa-spinner fa-spin"></i>
                                <span className="text-sm font-bold">Redirecting to dashboard...</span>
                            </div>
                        </div>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center text-white text-5xl mb-6 shadow-2xl mx-auto">
                            <i className="fas fa-times"></i>
                        </div>
                        <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Verification Failed</h1>
                        <p className="text-stone-300 text-lg mb-8">{message}</p>
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
                            <p className="text-stone-400 text-sm mb-4">Your verification link may have expired.</p>
                            <Link
                                to="/resend-verification"
                                className="inline-block bg-amber-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-amber-500 transition-all active:scale-95"
                            >
                                Resend Verification Email
                            </Link>
                        </div>
                        <Link
                            to="/login"
                            className="inline-block text-stone-400 hover:text-white font-medium transition-colors"
                        >
                            ← Back to login
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default VerifyEmailPage;
