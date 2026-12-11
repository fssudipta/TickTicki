import React, { useState, useEffect } from 'react';
import { TrendingUp, MapPin, Star, MessageCircle, BarChart2, Truck } from 'lucide-react';
import axios from 'axios';

const backendUrl = process.env.REACT_APP_BACKEND_URL;
const MonthlyReport = ({ setCurrentView }) => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                const res = await axios.get(`${backendUrl}/api/admin/report/monthly`, {
                    headers: {
                        Authorization: token ? `Bearer ${token}` : undefined
                    }
                });
                setReport(res.data);
            } catch (err) {
                console.error('Failed to load report', err);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading monthly report...</p>
                </div>
            </div>
        );
    }

    // Defensive: check for null or error API response
    if (!report || typeof report !== 'object' || (!report.period && !report.success)) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-2xl text-red-600 font-bold mb-2">Failed to load monthly report</div>
                    <button onClick={() => setCurrentView('admin')} className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">Back to Dashboard</button>
                </div>
            </div>
        );
    }

    // If backend wraps data with {success, report: {...}}
    const data = report.period ? report : report.report ? report.report : report;

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Monthly Analytics Report</h1>
                    <button
                        onClick={() => setCurrentView('admin')}
                        className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        Back to Dashboard
                    </button>
                </div>

                <div className="text-sm text-gray-500 mb-6">
                    Period: {data.period || 'N/A'} • Generated: {data.generatedAt ? new Date(data.generatedAt).toLocaleString() : 'N/A'}
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300">
                                <BarChart2 className="w-8 h-8" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Revenue</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">৳{report.totalRevenue}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300">
                                <Star className="w-8 h-8" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Avg. Rating</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{report.averageRating ?? 0} <span className="text-yellow-500">★</span></p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300">
                                <MessageCircle className="w-8 h-8" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Feedbacks</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{report.feedbackCount ?? 0}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300">
                                <TrendingUp className="w-8 h-8" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Confirmed</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{report.statusSummary.confirmed || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Popular Routes */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">🚀 Most Popular Routes</h2>
                        <div className="space-y-3">
                            {(report.popularRoutes || []).map((route, i) => (
                                <div key={i} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                    <div className="flex items-center">
                                        <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2" />
                                        <span className="font-medium">{route.route}</span>
                                    </div>
                                    <span className="text-sm text-gray-600 dark:text-gray-300">{route.booking_count} bookings</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Top Vehicles */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">🚄 Top Booked Vehicles</h2>
                        <div className="space-y-3">
                            {(report.topVehicles || []).map((v, i) => (
                                <div key={i} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                    <div>
                                        <div className="font-medium">{v.vehicle_type} {v.registration_number}</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-300">{v.count} trips</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* User Feedback */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 lg:col-span-2">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">💬 User Feedback & Ratings <span className='text-xs font-normal text-gray-500'>({report.feedbackCount ?? 0})</span></h2>
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                            {!(report.feedbackCount > 0) ? (
                                <p className="text-gray-500">No feedback received yet.</p>
                            ) : (
                                (report.feedbacks || []).map((fb, i) => (
                                    <div key={i} className="border-b border-gray-200 dark:border-gray-700 pb-4">
                                        <div className="flex justify-between">
                                            <div>
                                                <p className="font-medium">{fb.name}</p>
                                                <p className="text-sm text-gray-600 dark:text-gray-300">{fb.email} • {fb.route}</p>
                                            </div>
                                            <div className="flex items-center">
                                                <Star className="w-4 h-4 text-yellow-500 mr-1" />
                                                <span className="text-sm font-medium">{fb.rating}</span>
                                            </div>
                                        </div>
                                        <p className="mt-2 text-gray-700 dark:text-gray-300">{fb.message}</p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {new Date(fb.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Booking Status Summary */}
                <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">📊 Booking Status Summary</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(report.statusSummary || {}).map(([status, count]) => (
                            <div key={status} className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <div className="font-bold text-xl text-gray-900 dark:text-white">{count}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-300 capitalize">{status}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MonthlyReport;