import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { userAPI } from '../../services/api';

const UserProfilePage: React.FC = () => {
    const { user, updateProfile, refreshUser } = useAuth();

    const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Profile form
    const [profileData, setProfileData] = useState({
        full_name: user?.name || '',
        phone: user?.phone || '',
    });

    // Password form
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setProfileData({
            ...profileData,
            [e.target.name]: e.target.value,
        });
        setMessage(null);
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value,
        });
        setMessage(null);
    };

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);

        try {
            await updateProfile({
                name: profileData.full_name,
                phone: profileData.phone,
            });
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setMessage({ type: 'error', text: 'Password must be at least 8 characters long' });
            return;
        }

        setIsLoading(true);

        try {
            await userAPI.changePassword(passwordData.currentPassword, passwordData.newPassword);
            setMessage({ type: 'success', text: 'Password changed successfully!' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to change password' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#fcfbf7] py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-black text-stone-900 mb-2 tracking-tighter">Profile Settings</h1>
                    <p className="text-stone-600 font-medium">Manage your account settings and preferences</p>
                </div>

                {/* Message Alert */}
                {message && (
                    <div className={`mb-6 p-4 rounded-2xl border ${message.type === 'success'
                            ? 'bg-green-50 border-green-200 text-green-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                        }`}>
                        <div className="flex items-center space-x-2">
                            <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                            <p className="font-medium text-sm">{message.text}</p>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex space-x-2 mb-6">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`px-6 py-3 rounded-2xl font-black text-sm tracking-tight transition-all ${activeTab === 'profile'
                                ? 'bg-stone-900 text-white shadow-lg'
                                : 'bg-white text-stone-600 hover:bg-stone-50'
                            }`}
                    >
                        <i className="fas fa-user mr-2"></i>
                        Profile Info
                    </button>
                    <button
                        onClick={() => setActiveTab('security')}
                        className={`px-6 py-3 rounded-2xl font-black text-sm tracking-tight transition-all ${activeTab === 'security'
                                ? 'bg-stone-900 text-white shadow-lg'
                                : 'bg-white text-stone-600 hover:bg-stone-50'
                            }`}
                    >
                        <i className="fas fa-lock mr-2"></i>
                        Security
                    </button>
                </div>

                {/* Content */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                    {activeTab === 'profile' && (
                        <form onSubmit={handleProfileSubmit} className="space-y-6">
                            <div>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={profileData.full_name}
                                    onChange={handleProfileChange}
                                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={user?.email || ''}
                                    disabled
                                    className="w-full bg-stone-100 border border-stone-200 rounded-xl px-4 py-3 text-stone-500 cursor-not-allowed"
                                />
                                <p className="text-xs text-stone-400 mt-2">
                                    <i className="fas fa-info-circle mr-1"></i>
                                    Contact support to change your email address
                                </p>
                            </div>

                            <div>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={profileData.phone}
                                    onChange={handleProfileChange}
                                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                    placeholder="+1 (555) 123-4567"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                    Subscription Plan
                                </label>
                                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                                    <span className="font-black text-amber-800 uppercase text-sm tracking-wider">
                                        {user?.subscription_plan || 'Free'}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-stone-900 text-white py-4 rounded-2xl font-black tracking-tight hover:bg-stone-800 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center space-x-2">
                                        <i className="fas fa-spinner fa-spin"></i>
                                        <span>Saving...</span>
                                    </span>
                                ) : (
                                    'Save Changes'
                                )}
                            </button>
                        </form>
                    )}

                    {activeTab === 'security' && (
                        <form onSubmit={handlePasswordSubmit} className="space-y-6">
                            <div>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                    Current Password
                                </label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    required
                                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    required
                                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2 block">
                                    Confirm New Password
                                </label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    required
                                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-stone-900 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                                <p className="text-xs text-amber-800">
                                    <i className="fas fa-shield-alt mr-2"></i>
                                    <strong>Security Note:</strong> Changing your password will log you out of all devices.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-stone-900 text-white py-4 rounded-2xl font-black tracking-tight hover:bg-stone-800 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center space-x-2">
                                        <i className="fas fa-spinner fa-spin"></i>
                                        <span>Changing Password...</span>
                                    </span>
                                ) : (
                                    'Change Password'
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserProfilePage;
