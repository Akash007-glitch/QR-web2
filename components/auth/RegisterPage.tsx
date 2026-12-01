import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext';

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        full_name: '',
        phone: '',
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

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

    const passwordStrength = getPasswordStrength(formData.password);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }

        setIsLoading(true);

        try {
            await register({
                email: formData.email,
                password: formData.password,
                full_name: formData.full_name,
                phone: formData.phone || undefined,
            });
            setSuccess(true);
        } catch (err: any) {
            setError(err.message || 'Registration failed. Please try again.');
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
                        <i className="fas fa-check"></i>
                    </div>
                    <h1 className="text-4xl font-black text-white mb-4 tracking-tighter">Check Your Email!</h1>
                    <p className="text-stone-300 mb-8 text-lg">
                        We've sent a verification link to <strong className="text-amber-500">{formData.email}</strong>.
                        Click the link in the email to activate your account.
                    </p>
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
                        <p className="text-stone-400 text-sm mb-4">Didn't receive the email?</p>
                        <Link
                            to="/resend-verification"
                            className="text-amber-500 hover:text-amber-400 font-bold text-sm transition-colors"
                        >
                            Resend verification email
                        </Link>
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
                        <i className="fas fa-user-plus"></i>
                    </div>
                    <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">Create Account</h1>
                    <p className="text-stone-400 font-medium">Start managing your QR menu today</p>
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

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                placeholder="your@email.com"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                Phone (Optional)
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                placeholder="+1 (555) 123-4567"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-stone-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                placeholder="••••••••"
                            />
                            {formData.password && (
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
                                Confirm Password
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
                            className="w-full bg-amber-600 text-white py-4 rounded-2xl font-black text-lg tracking-tight hover:bg-amber-500 active:scale-95 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center space-x-2">
                                    <i className="fas fa-spinner fa-spin"></i>
                                    <span>Creating account...</span>
                                </span>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-stone-400 text-sm">
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                className="text-amber-500 hover:text-amber-400 font-bold transition-colors"
                            >
                                Login
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
