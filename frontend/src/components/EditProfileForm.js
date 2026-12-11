import React, { useState } from 'react';
import { Calendar, Mail, Phone } from 'lucide-react';
import { apiCall } from '../utils/api';

const EditProfileForm = ({ userData, setUser, setCurrentView, isDark, isAdminEdit }) => {
    const [formData, setFormData] = useState({
        name: userData?.name || '',
        email: userData?.email || '',
        dob: userData?.dob || '',
        nid: userData?.nid || '',
        contact_number: userData?.contact_number || ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const requestBody = isAdminEdit ? { name: formData.name } : { name: formData.name, contact_number: formData.contact_number };

            const data = await apiCall('/api/auth/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });
            setUser(data.data.user);
            setCurrentView('profile');
        } catch (err) {
            setError('Could not update profile. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setCurrentView('profile');
    };

    return (
        <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-green-900/20 to-green-950/10' : 'bg-gradient-to-br from-green-50 to-green-100'} flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300`}>
            <div className="max-w-md w-full space-y-8">
                <div className={`${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'} p-8 rounded-2xl shadow-xl transition-colors duration-300`}>
                    <div className="text-center mb-6">
                        <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Edit Profile</h2>
                        <p className={`mt-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Update your account information</p>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Full Name</label>
                            <input
                                type="text"
                                required
                                className={`w-full px-4 py-3 border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors`}
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Email</label>
                            <div className="relative">
                                <Mail className={`absolute left-3 top-3 h-5 w-5 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                                <input
                                    type="email"
                                    disabled
                                    className={`w-full pl-10 pr-4 py-3 ${isDark ? 'bg-gray-600 border-gray-500 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'} rounded-lg cursor-not-allowed`}
                                    value={formData.email}
                                />
                            </div>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Email cannot be changed</p>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Date of Birth</label>
                            <div className="relative">
                                <Calendar className={`absolute left-3 top-3 h-5 w-5 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                                <input
                                    type="date"
                                    disabled
                                    className={`w-full pl-10 pr-4 py-3 border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors`}
                                    value={formData.dob}
                                />
                            </div>
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>NID Number</label>
                            <input
                                type="text"
                                disabled
                                className={`w-full px-4 py-3 border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors`}
                                value={formData.nid}
                            />
                        </div>
                        <div>
                            <label className={`block text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Contact Number</label>
                            <div className="relative">
                                <Phone className={`absolute left-3 top-3 h-5 w-5 ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                                <input
                                    type="tel"
                                    required
                                    className={`w-full pl-10 pr-4 py-3 border ${isDark ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors`}
                                    placeholder="Enter your contact number"
                                    value={formData.contact_number}
                                    onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                                />
                            </div>
                        </div>
                        {error && <p className="text-red-600 dark:text-red-400 text-sm text-center">{error}</p>}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                            type="button"
                            onClick={handleCancel}
                            className={`w-full mt-2 ${isDark ? 'text-gray-300 hover:text-gray-100' : 'text-gray-600 hover:text-gray-800'} py-2 transition-colors`}
                        >
                            Cancel
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditProfileForm;