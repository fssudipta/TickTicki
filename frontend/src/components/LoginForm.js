import React, { useState } from 'react';
import { Mail, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { apiCall } from '../utils/api';

const LoginForm = ({ setCurrentView, setUser }) => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [isAdmin, setIsAdmin] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // Determine the endpoint based on login type
            try {
            const endpoint = isAdmin 
                ? '/api/auth/admin-login'
                : '/api/auth/login';

            const data = await apiCall(endpoint, {
                method: 'POST',
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            localStorage.setItem('accessToken', data.data.accessToken);
            localStorage.setItem('refreshToken', data.data.refreshToken);
            
            const userData = {
                ...data.data.user,
                role: isAdmin ? 'admin' : 'user',
                isAdmin: isAdmin
            };

            setUser(userData);
            
            if (isAdmin) {
                setCurrentView('admin');
            } else {
                setCurrentView('home');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(err.message || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
        } catch (err) {
            console.error('Login error:', err);
            setError('Network error. Please check your connection and try again.');
        } finally {
            setIsLoading(false);
        }
    };



    return (
        <div className="min-h-screen bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div className="bg-[#FDFAF6] dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-[#E4EFE7] dark:border-gray-700">
                    <div className="text-center mb-6">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Sign In</h2>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">
                            Access your TickTicki {isAdmin ? 'Admin Panel' : 'account'}
                        </p>
                    </div>

                    <div className="flex mb-6">
                        <button
                            onClick={() => setIsAdmin(false)}
                            className={`flex-1 py-2 px-4 rounded-l-lg transition-colors ${!isAdmin
                                ? 'bg-[#99BC85] text-white shadow-sm'
                                : 'bg-[#FAF1E6] dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-[#E4EFE7] dark:hover:bg-gray-600'
                                }`}
                        >
                            User
                        </button>
                        <button
                            onClick={() => setIsAdmin(true)}
                            className={`flex-1 py-2 px-4 rounded-r-lg transition-colors flex items-center justify-center ${isAdmin
                                ? 'bg-red-600 text-white shadow-sm'
                                : 'bg-[#FAF1E6] dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-[#E4EFE7] dark:hover:bg-gray-600'
                                }`}
                        >
                            <Shield className="w-4 h-4 mr-1" />
                            Admin
                        </button>
                    </div>

                    {/* Admin warning */}
                    {isAdmin && (
                        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg">
                            <div className="flex items-center">
                                <Shield className="w-5 h-5 text-red-500 mr-2" />
                                <p className="text-sm text-red-700 dark:text-red-300">
                                    Admin login - Use authorized credentials only
                                </p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg text-red-700 dark:text-red-300 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="email"
                                    required
                                    disabled={isLoading}
                                    className="w-full pl-10 pr-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    placeholder={isAdmin ? "Enter admin email" : "Enter your email"}
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    disabled={isLoading}
                                    className="w-full pl-4 pr-12 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    placeholder={isAdmin ? "Enter admin password" : "Enter your password"}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                                <button
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50" 
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-3 rounded-lg font-semibold transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${
                                isAdmin 
                                    ? 'bg-red-600 text-white hover:bg-red-700'
                                    : 'bg-[#99BC85] text-white hover:bg-[#87a673] dark:hover:bg-[#87a673]'
                            }`}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    {isAdmin ? 'Authenticating...' : 'Signing In...'}
                                </>
                            ) : (
                                <>
                                    {isAdmin && <Shield className="w-5 h-5 mr-2" />}
                                    {isAdmin ? 'Admin Sign In' : 'Sign In'}
                                </>
                            )}
                        </button>
                    </form>



                    <div className="mt-6 text-center">
                        <p className="text-gray-600 dark:text-gray-300">
                            {!isAdmin && (
                                <>
                                    Don't have an account?{' '}
                                    <button
                                        onClick={() => setCurrentView('signup')}
                                        disabled={isLoading}
                                        className="text-[#99BC85] hover:text-[#87a673] dark:text-[#99BC85] dark:hover:text-[#87a673] font-medium transition-colors disabled:opacity-50"
                                    >
                                        Sign up
                                    </button>
                                </>
                            )}
                            {isAdmin && (
                                <span className="text-sm text-gray-500">
                                    Contact system administrator for admin access
                                </span>
                            )}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginForm;