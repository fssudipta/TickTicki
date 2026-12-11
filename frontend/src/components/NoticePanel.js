import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, Trash2, Plus } from 'lucide-react';

const NoticePanel = ({ 
    setCurrentView, 
    notices = [], 
    setNotices = () => {}, 
    addNotice = () => {},
    deleteNotice = () => {},
    isAdmin = false 
}) => {
    const [newNotice, setNewNotice] = useState({ route: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAdd = async () => {
        if (!newNotice.route.trim() || !newNotice.message.trim()) {
            alert('Please fill in both route and message fields.');
            return;
        }

        setIsSubmitting(true);
        
        try {
            // Use the addNotice function passed from parent
            addNotice({
                route: newNotice.route.trim(),
                message: newNotice.message.trim()
            });
            
            // Clear the form
            setNewNotice({ route: '', message: '' });
            
            // Show success message
            alert('Notice posted successfully!');
        } catch (error) {
            console.error('Error adding notice:', error);
            alert('Failed to post notice. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = (noticeId) => {
        if (window.confirm('Are you sure you want to delete this notice?')) {
            deleteNotice(noticeId);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handleAdd();
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <button
                    onClick={() => setCurrentView(isAdmin ? 'admin' : 'home')}
                    className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to {isAdmin ? 'Dashboard' : 'Home'}
                </button>

                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {isAdmin ? 'Manage Route Notices' : 'Route Notices & Updates'}
                    </h1>
                    {!isAdmin && notices.length > 0 && (
                        <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 px-3 py-1 rounded-full text-sm font-medium">
                            {notices.length} Active Notice{notices.length !== 1 ? 's' : ''}
                        </span>
                    )}
                </div>

                {/* Add New Notice - Only for Admin */}
                {isAdmin && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center mb-4">
                            <Plus className="w-5 h-5 text-blue-600 mr-2" />
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Post New Notice</h2>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Route
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g., Dhaka → Sylhet"
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                    value={newNotice.route}
                                    onChange={(e) => setNewNotice({ ...newNotice, route: e.target.value })}
                                    onKeyPress={handleKeyPress}
                                    maxLength={50}
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Notice Message
                                </label>
                                <textarea
                                    placeholder="Enter the notice message..."
                                    rows="4"
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-vertical"
                                    value={newNotice.message}
                                    onChange={(e) => setNewNotice({ ...newNotice, message: e.target.value })}
                                    onKeyPress={handleKeyPress}
                                    maxLength={500}
                                />
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {newNotice.message.length}/500 characters • Press Ctrl+Enter to post
                                </p>
                            </div>
                            
                            <button
                                onClick={handleAdd}
                                disabled={isSubmitting || !newNotice.route.trim() || !newNotice.message.trim()}
                                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                            >
                                {isSubmitting ? 'Posting...' : 'Post Notice'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Notices List */}
                <div className="space-y-4">
                    {notices.length === 0 ? (
                        <div className="text-center py-16">
                            <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                No notices available
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400">
                                {isAdmin 
                                    ? 'Post your first notice to keep passengers informed about route updates.'
                                    : 'Check back later for important route updates and announcements.'
                                }
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                    All Notices ({notices.length})
                                </h3>
                                {isAdmin && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Click delete to remove notices
                                    </p>
                                )}
                            </div>
                            
                            {notices.map(notice => (
                                <div key={notice.id} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start flex-1">
                                            <AlertTriangle className="w-6 h-6 text-yellow-600 mr-3 mt-1 flex-shrink-0" />
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-1">
                                                    {notice.route}
                                                </h3>
                                                <p className="text-yellow-700 dark:text-yellow-200 leading-relaxed">
                                                    {notice.message}
                                                </p>
                                                <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-3 flex items-center">
                                                    <span>Posted on: {new Date(new Date(notice.date).getTime() + (6 * 60 * 60 * 1000)).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', hour12: true })}</span>
                                                    {isAdmin && (
                                                        <span className="ml-2 text-xs bg-yellow-200 dark:bg-yellow-800 px-2 py-1 rounded">
                                                            ID: {notice.id}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                        {isAdmin && (
                                            <button
                                                onClick={() => handleDelete(notice.id)}
                                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 ml-4 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                title="Delete this notice"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </div>

                {/* Footer for non-admin users */}
                {!isAdmin && notices.length > 0 && (
                    <div className="mt-8 text-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Stay updated with the latest route information and travel advisories.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NoticePanel;