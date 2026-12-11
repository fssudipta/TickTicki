import React, { useState, useEffect } from 'react';
import { apiCall } from '../utils/api';
import {
    User,
    Mail,
    Phone,
    Calendar,
    CreditCard,
    Edit3,
    ArrowLeft,
    Star,
    MessageCircle,
    Send,
} from 'lucide-react';

const MainProfile = ({ setCurrentView, isDark }) => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [feedbacks, setFeedbacks] = useState([]);

    

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            setError('');
            try {
                const data = await apiCall('/api/auth/profile');
                setProfile(data.data.user);
            } catch (err) {
                setError('Could not load profile. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        const fetchFeedbacks = async () => {
        try {
            const data = await apiCall('/api/feedback/my');
                if (data.success) {
                    setFeedbacks(data.feedbacks);
                }
            } catch (err) {
                console.error('Failed to load feedbacks');
            }
        };

        fetchProfile();
        fetchFeedbacks();
    }, []);

    const handleEditProfile = () => {
        if (!setCurrentView) return;
        setCurrentView('editProfile');
    };

    const handleBackToHome = () => {
        if (!setCurrentView) return;
        setCurrentView('home');
    };

    const handleSubmitFeedback = async (e) => {
        e.preventDefault();
        if (!rating || !feedback.trim()) return;

        setSubmitting(true);
        try {
            const res = await apiCall('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rating,
                    message: feedback.trim(),
                }),
            });
            console.log('API Call Response:', res);
            // The apiCall utility already parses JSON, so `res` is already the parsed object
            // The backend sends { success: true, feedback: newFeedback[0] }
            // So, we need to access res.feedback
            if (res.success && res.feedback) {
                setFeedbacks([res.feedback, ...feedbacks]);
                setFeedback('');
                setRating(0);
                setSubmitting(false);
                setError('');
            } else {
                throw new Error(res.message || 'Failed to submit feedback');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };


// Always show the feedback form, but show warnings if profile is missing or error/loading
let warning = null;
if (loading) {
    warning = <p className="text-gray-600 dark:text-gray-300 mb-4">Loading profile...</p>;
}
if (error) {
    warning = <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>;
}
if (!profile && !loading && !error) {
    warning = <p className="text-red-600 dark:text-red-400 mb-4">No profile found. Please log in.</p>;
}


return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-green-900/20 to-green-950/10' : 'bg-gradient-to-br from-green-50 to-green-100'} py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300`}>
        <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <button
                    onClick={handleBackToHome}
                    className={`flex items-center ${isDark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'} transition-colors`}
                >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back to Home
                </button>
                <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>My Profile</h1>
                <div className="w-20"></div>
            </div>

            {/* Show warning if any */}
            {warning && (
                <div className="mb-4 text-center">{warning}</div>
            )}

            {/* Profile Card (only if profile exists) */}
            {profile && (
                <div className={`${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'} rounded-2xl shadow-xl overflow-hidden`}>
                    {/* Profile Header */}
                    <div className="bg-gradient-to-r from-green-600 to-green-700 px-8 py-12 text-center">
                        <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
                            <User className="h-12 w-12 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">{profile.name || 'User Name'}</h2>
                        <p className="text-green-100 capitalize">Passenger</p>
                    </div>

                    {/* Profile Details */}
                    <div className={`${isDark ? 'bg-gray-900' : 'p-8'} transition-colors duration-300`}>
                        <div className="grid gap-6">
                            <div className={`flex items-center p-4 ${isDark ? 'bg-gray-700 border border-gray-600' : 'bg-gray-50'} rounded-lg`}>
                                <Mail className={`h-6 w-6 ${isDark ? 'text-green-400' : 'text-green-600'} mr-4`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Email Address</p>
                                    <p className={`${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{profile.email || 'Not provided'}</p>
                                </div>
                            </div>
                            <div className={`flex items-center p-4 ${isDark ? 'bg-gray-700 border border-gray-600' : 'bg-gray-50'} rounded-lg`}>
                                <Phone className={`h-6 w-6 ${isDark ? 'text-green-400' : 'text-green-600'} mr-4`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Contact Number</p>
                                    <p className={`${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{profile.contact_number || 'Not provided'}</p>
                                </div>
                            </div>
                            <div className={`flex items-center p-4 ${isDark ? 'bg-gray-700 border border-gray-600' : 'bg-gray-50'} rounded-lg`}>
                                <Calendar className={`h-6 w-6 ${isDark ? 'text-green-400' : 'text-green-600'} mr-4`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Date of Birth</p>
                                    <p className={`${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{profile.dob ? (new Date(profile.dob).toString() !== 'Invalid Date' ? new Date(profile.dob).toLocaleDateString() : 'Not provided') : 'Not provided'}</p>
                                </div>
                            </div>
                            <div className={`flex items-center p-4 ${isDark ? 'bg-gray-700 border border-gray-600' : 'bg-gray-50'} rounded-lg`}>
                                <CreditCard className={`h-6 w-6 ${isDark ? 'text-green-400' : 'text-green-600'} mr-4`} />
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>NID Number</p>
                                    <p className={`${isDark ? 'text-gray-100' : 'text-gray-900'}`}>{profile.nid || 'Not provided'}</p>
                                </div>
                            </div>
                        </div>

                        <div className={`mt-8 pt-6 ${isDark ? 'border-t border-gray-700' : 'border-t border-gray-200'}`}>
                            <button
                                onClick={handleEditProfile}
                                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center"
                            >
                                <Edit3 className="h-5 w-5 mr-2" />
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Rating & Feedback Section (only for non-admins) */}
            {profile && !profile.isAdmin && (
                <div className={`mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700`}>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Rate Your Experience</h2>

                    {/* Star Rating */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Rating</label>
                        <div className="flex space-x-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className="focus:outline-none"
                                >
                                    <Star
                                        className={`w-8 h-8 ${
                                            star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 dark:text-gray-600'
                                        }`}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Feedback Form */}
                    <form onSubmit={handleSubmitFeedback}>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Feedback</label>
                            <textarea
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                placeholder="Tell us about your experience with TickTicki..."
                                rows="4"
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={submitting || !rating || !feedback.trim()}
                            className={`flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors ${
                                submitting || !rating || !feedback.trim() ? 'opacity-70 cursor-not-allowed' : ''
                            }`}
                        >
                            <Send className="w-5 h-5 mr-2" />
                            {submitting ? 'Sending...' : 'Submit Feedback'}
                        </button>
                    </form>
                </div>
            )}

            {/* My Feedbacks (only for non-admins) */}
            {profile && !profile.isAdmin && (
                <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">My Feedback</h2>
                    {feedbacks.length === 0 ? (
                        <p className="text-gray-500 dark:text-gray-400">You haven't submitted any feedback yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {feedbacks.map((fb) => (
                                <div key={fb.id} className={`p-4 rounded-lg border ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
                                    <div className="flex items-center mb-2">
                                        <Star className="w-5 h-5 text-yellow-500 mr-1" />
                                        <span className="font-medium">{fb.rating} ★</span>
                                    </div>
                                    <p className="text-gray-700 dark:text-gray-300 mb-2">{fb.message}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {new Date(new Date(fb.created_at).getTime() + (6 * 60 * 60 * 1000)).toLocaleString(undefined, {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: 'numeric',
                                            minute: 'numeric',
                                            hour12: true
                                        })}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    </div>
);
};

export default MainProfile;