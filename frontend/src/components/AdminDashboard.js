import React, { useEffect, useState, useCallback } from 'react';
import { apiCall } from '../utils/api';
import { Users, Ticket, RefreshCw, AlertTriangle, Bell, Plus, Loader } from 'lucide-react';
import NoticePanel from './NoticePanel'; // Import NoticePanel

const AdminDashboard = ({ setCurrentView }) => {
    const [stats, setStats] = useState({});
    const [recentBookings, setRecentBookings] = useState([]);
    const [pendingRefunds, setPendingRefunds] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [notices, setNotices] = useState([]); // Add state for notices
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [lastUpdated, setLastUpdated] = useState(null);
    const [currentAdminView, setCurrentAdminView] = useState('dashboard'); // New state for internal view

    

    // Accept a showLoading param (default true)
    const fetchData = useCallback(async (showLoading = true) => {
        if (showLoading) setLoading(true);
        setError('');
        try {
            const [statsData, bookingsData, refundsData, feedbacksData, noticesData] = await Promise.all([
                apiCall('/api/admin/stats'),
                apiCall('/api/admin/recent-bookings'),
                apiCall('/api/admin/pending-refunds'),
                apiCall('/api/feedback'),
                apiCall('/api/notices') // Fetch notices
            ]);

            setStats(statsData.stats || {});
            setRecentBookings(bookingsData.bookings || []);
            setPendingRefunds(refundsData.refunds || []);
            setFeedbacks(feedbacksData.feedbacks || []);
            setNotices(noticesData.notices || []); // Set notices state
            setLastUpdated(new Date());
        } catch (err) {
            setError('Could not load admin dashboard data.');
        } finally {
            setLoading(false);
        }
    }, []);

    // Manual refresh on mount
    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Auto-refresh every 10 seconds (no loading animation)
    useEffect(() => {
        const interval = setInterval(() => {
            fetchData(false); // false: don't show loading
        }, 10000);
        return () => clearInterval(interval);
    }, [fetchData]);

    const handleApproveRefund = async (id) => {
        try {
            const res = await apiCall(`/api/admin/refunds/${id}/approve`, {
                method: 'PUT',
            });
            if (res.refund) {
                setPendingRefunds(pendingRefunds.map(r => r.refund_id === id ? res.refund : r));
            }
        } catch (error) {
            console.error('Error approving refund:', error);
        }
    };

    const handleRejectRefund = async (id) => {
        try {
            const res = await apiCall(`/api/admin/refunds/${id}/reject`, {
                method: 'PUT',
            });
            if (res.refund) {
                setPendingRefunds(pendingRefunds.map(r => r.refund_id === id ? res.refund : r));
            }
        } catch (error) {
            console.error('Error rejecting refund:', error);
        }
    };

    // Functions to pass to NoticePanel
    const addNotice = async (noticeData) => {
        try {
            const response = await apiCall('/api/notices', {
                method: 'POST',
                body: JSON.stringify(noticeData),
            });
            if (response.ok) {
                fetchData(); // Re-fetch all data to update notices list
            } else {
                console.error('Failed to add notice');
            }
        } catch (error) {
            console.error('Error adding notice:', error);
        }
    };

    const deleteNotice = async (id) => {
        try {
            const response = await apiCall(`/api/notices/${id}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                fetchData(); // Re-fetch all data to update notices list
            } else {
                console.error('Failed to delete notice');
            }
        } catch (error) {
            console.error('Error deleting notice:', error);
        }
    };

    const statItems = [
        { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600' },
        { label: 'Total Bookings', value: stats.totalBookings, icon: Ticket, color: 'text-green-600' },
        { label: 'Pending Refund Requests', value: stats.pendingRefunds, icon: RefreshCw, color: 'text-orange-600' },
        { label: 'Active Notices', value: stats.activeNotices, icon: Bell, color: 'text-yellow-600' },
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                <div className="flex items-center space-x-2">
                    <Loader className="w-8 h-8 text-blue-600 animate-spin" />
                    <p className="text-lg font-semibold text-gray-800 dark:text-white">Loading Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8">
            {currentAdminView === 'dashboard' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-4">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
                        <div className="flex items-center space-x-4">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'N/A'}
                            </div>
                            <button
                                onClick={fetchData}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                            >
                                <RefreshCw className="w-5 h-5" />
                                <span>Refresh</span>
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        {statItems.map((stat, i) => (
                            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 hover:shadow-lg transition-shadow">
                                <div className="flex items-center">
                                    <div className={`p-3 rounded-full ${stat.color} bg-opacity-10`}>
                                        <stat.icon className={`w-8 h-8 ${stat.color}`} />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{stat.label}</p>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Recent Bookings */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Bookings</h2>
                            <div className="space-y-4">
                                {recentBookings.map((ticket) => (
                                    <div key={ticket.booking_id} className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{ticket.booking_id}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">{ticket.user} • {ticket.origin} → {ticket.destination}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(new Date(ticket.booking_date).getTime() + (6 * 60 * 60 * 1000)).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${ticket.status === 'confirmed'
                                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                            }`}>
                                            {ticket.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Pending Refund Requests */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Pending Refunds</h2>
                                <button
                                    onClick={() => setCurrentView('refund-management')}
                                    className="text-orange-600 hover:text-orange-800 dark:text-orange-400 dark:hover:text-orange-200 text-sm font-medium"
                                >
                                    Manage All
                                </button>
                            </div>

                            {pendingRefunds.length === 0 ? (
                                <div className="text-center py-8">
                                    <RefreshCw className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">No pending refund requests</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pendingRefunds.slice(0, 3).map((request) => (
                                        <div key={request.refund_id} className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-orange-800 dark:text-orange-300 text-sm">
                                                        Ticket #{request.ticket_id}
                                                    </p>
                                                    <p className="text-orange-700 dark:text-orange-200 text-xs mt-1">
                                                        {request.user} • {request.origin} → {request.destination}
                                                    </p>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <p className="text-orange-600 dark:text-orange-400 text-xs">
                                                            Amount: ৳{request.refund_amount}
                                                        </p>
                                                        <p className="text-orange-600 dark:text-orange-400 text-xs">
                                                            {new Date(new Date(request.request_date).getTime() + (6 * 60 * 60 * 1000)).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="ml-3 flex space-x-1">
                                                    <button
                                                        onClick={() => handleApproveRefund(request.refund_id)}
                                                        title="Approve Refund"
                                                        className="w-8 h-8 bg-green-600 text-white rounded hover:bg-green-700 text-xs flex items-center justify-center"
                                                    >
                                                        ✓
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectRefund(request.refund_id)}
                                                        title="Reject Refund"
                                                        className="w-8 h-8 bg-red-600 text-white rounded hover:bg-red-700 text-xs flex items-center justify-center"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {pendingRefunds.length > 3 && (
                                        <div className="text-center pt-2">
                                            <button
                                                onClick={() => setCurrentView('refund-management')}
                                                className="text-orange-700 dark:text-orange-300 hover:text-orange-900 dark:hover:text-orange-100 text-xs font-medium"
                                            >
                                                +{pendingRefunds.length - 3} more requests
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* User Feedbacks Section */}
                    <div className="mt-12 bg-white dark:bg-gray-800 rounded-xl shadow p-6 border border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">User Feedbacks</h2>
                        {loading ? (
                            <p className="text-gray-500 dark:text-gray-400">Loading feedbacks...</p>
                        ) : error ? (
                            <p className="text-red-500 dark:text-red-400">{error}</p>
                        ) : feedbacks.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400">No feedbacks submitted yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {feedbacks.map(fb => (
                                    <div key={fb.id} className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                        <div className="flex items-center mb-2">
                                            <span className="font-semibold text-green-700 dark:text-green-300 mr-2">{fb.name}</span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">{fb.email}</span>
                                            <span className="ml-2 text-yellow-500 font-bold">{fb.rating} ★</span>
                                        </div>
                                        <p className="text-gray-800 dark:text-gray-200 mb-1">{fb.message}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(new Date(fb.created_at).getTime() + (6 * 60 * 60 * 1000)).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <button
                            onClick={() => setCurrentAdminView('notice-panel')} // Update internal view
                            className="bg-blue-600 text-white py-4 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 font-medium"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Post Route Notice</span>
                        </button>
                        <button
                            onClick={() => setCurrentView('refund-management')}
                            className="bg-orange-600 text-white py-4 rounded-xl hover:bg-orange-700 transition-colors flex items-center justify-center space-x-2 font-medium"
                        >
                            <RefreshCw className="w-5 h-5" />
                            <span>Manage Refunds</span>
                        </button>
                        <button
                            onClick={() => setCurrentView('monthly-report')}
                            className="bg-purple-600 text-white py-4 rounded-xl hover:bg-purple-700 transition-colors font-medium"
                        >
                            Generate Monthly Report
                        </button>
                    </div>
                </div>
            )}

            {currentAdminView === 'notice-panel' && (
                <NoticePanel 
                    setCurrentView={setCurrentAdminView} // Pass internal view setter
                    notices={notices}
                    setNotices={setNotices}
                    addNotice={addNotice}
                    deleteNotice={deleteNotice}
                    isAdmin={true}
                />
            )}
        </div>
    );
};

export default AdminDashboard;