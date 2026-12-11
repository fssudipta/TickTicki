import React, { useState } from 'react';
import { AlertCircle, CheckCircle, XCircle, Clock, Ticket, MapPin, Calendar, ArrowRight } from 'lucide-react';
import { apiCall } from '../utils/api'; // Import apiCall

const Refund = ({ user, ticket, setCurrentView }) => {
    const [refundStatus, setRefundStatus] = useState(null); // paid, pending, cancelled
    const [reason, setReason] = useState('');
    const [message, setMessage] = useState(null);

    // Calculate refund info when component mounts or ticket changes
    React.useEffect(() => {
        if (ticket) {
            const refundInfo = calculateRefundAmount(ticket);
            setRefundStatus(refundInfo);
        }
    }, [ticket]);

    // If no ticket is provided, show message to go back
    if (!ticket) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 py-8">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center py-12">
                        <Ticket className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">No Ticket Selected</h2>
                        <p className="mb-6 text-gray-600 dark:text-gray-300">Please go back to your tickets to select one for refund.</p>
                        <button 
                            onClick={() => setCurrentView('mytickets')}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            Back to My Tickets
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const calculateRefundAmount = (ticket) => {
        const journeyDate = new Date(ticket.date);
        const daysUntilJourney = Math.ceil((journeyDate - new Date()) / (1000 * 60 * 60 * 24));

        if (ticket.status !== 'confirmed') return { eligible: false, amount: 0, reason: 'Only confirmed tickets are eligible for refund.' };

        if (daysUntilJourney > 7) {
            return { eligible: true, amount: ticket.price, reason: 'Full refund available' };
        } else if (daysUntilJourney > 3 && daysUntilJourney <= 7) {
            return { eligible: true, amount: ticket.price * 0.7, reason: '70% refund (within 7 days of journey)' };
        } else if (daysUntilJourney > 0 && daysUntilJourney <= 3) {
            return { eligible: true, amount: ticket.price * 0.5, reason: '50% refund (within 3 days of journey)' };
        } else {
            return { eligible: false, amount: 0, reason: 'No refund available (journey already started)' };
        }
    };

    const handleRefundConfirm = async () => {
        if (window.confirm("Are you sure you want to request a refund for this ticket?")) {
            try {
                const response = await apiCall(`/api/bookings/${ticket.booking_id}/refund`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ reason }),
                });
                setMessage({ type: 'success', text: response.message + (response.status === 'automated' ? ' (Automated)' : ' (Pending Admin Approval)') });
                setRefundStatus(prev => ({ ...prev, eligible: false })); // Disable further requests
            } catch (error) {
                console.error('Refund request failed:', error);
                setMessage({ type: 'error', text: error.message || 'Failed to submit refund request.' });
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
            case 'completed':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
            case 'cancelled':
                return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Request Refund</h1>
                    <p className="text-gray-600 dark:text-gray-300">Review your ticket and refund eligibility</p>
                </div>

                {/* Message Display */}
                {message && (
                    <div className={`p-4 mb-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message.text}
                    </div>
                )}

                {/* Selected Ticket */}
                <div className="bg-[#FDFAF6] dark:bg-gray-800 rounded-2xl shadow-xl border border-[#E4EFE7] dark:border-gray-700 p-6 mb-6">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#99BC85] to-[#87a673] rounded-full flex items-center justify-center">
                                <Ticket className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {ticket.from_location || ticket.from} → {ticket.to_location || ticket.to}
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Ticket #{ticket.id} • {new Date(ticket.date).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(ticket.status)}`}>
                            {ticket.status ? ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1) : 'Confirmed'}
                        </span>
                    </div>

                    {/* Ticket Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">From</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    {ticket.from_location || ticket.from}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center justify-center">
                            <ArrowRight className="w-5 h-5 text-[#99BC85]" />
                        </div>
                        <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">To</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    {ticket.to_location || ticket.to}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Journey Date</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                    {new Date(ticket.date).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Price</p>
                                <p className="font-medium text-gray-900 dark:text-white">৳{ticket.price}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Refund Info */}
                {refundStatus && (
                    <div className="bg-[#FDFAF6] dark:bg-gray-800 rounded-2xl shadow-xl border border-[#E4EFE7] dark:border-gray-700 p-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Refund Details</h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Ticket Info */}
                            <div>
                                <div className="bg-white dark:bg-gray-700 p-4 rounded-lg border border-[#E4EFE7] dark:border-gray-600">
                                    <div className="flex items-center space-x-3 mb-4">
                                        <div className="w-10 h-10 bg-gradient-to-br from-[#99BC85] to-[#87a673] rounded-full flex items-center justify-center">
                                            <Ticket className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                                Ticket #{ticket.id}
                                            </h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                Booked on {ticket.booking_date}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="flex items-center space-x-2">
                                            <MapPin className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-gray-500 dark:text-gray-400">From</p>
                                                <p className="text-gray-900 dark:text-white font-medium">{ticket.from_location || ticket.from}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <MapPin className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-gray-500 dark:text-gray-400">To</p>
                                                <p className="text-gray-900 dark:text-white font-medium">{ticket.to_location || ticket.to}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-gray-500 dark:text-gray-400">Journey Date</p>
                                                <p className="text-gray-900 dark:text-white font-medium">{new Date(ticket.date).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Clock className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-gray-500 dark:text-gray-400">Departure</p>
                                                <p className="text-gray-900 dark:text-white font-medium">{ticket.departure}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Refund Info */}
                            <div>
                                <div className="bg-white dark:bg-gray-700 p-4 rounded-lg border border-[#E4EFE7] dark:border-gray-600">
                                    {refundStatus && (
                                        <div className="space-y-4">
                                            {refundStatus.eligible ? (
                                                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                                                    <div className="flex items-start space-x-3">
                                                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                                                        <div>
                                                            <h4 className="font-semibold text-green-700 dark:text-green-400">Eligible for Refund</h4>
                                                            <p className="text-sm text-green-600 dark:text-green-300">
                                                                {refundStatus.reason}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="mt-3">
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">Refund Amount</p>
                                                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                            ৳{Math.round(refundStatus.amount)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                                                    <div className="flex items-start space-x-3">
                                                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                                                        <div>
                                                            <h4 className="font-semibold text-red-700 dark:text-red-400">Not Eligible</h4>
                                                            <p className="text-sm text-red-600 dark:text-red-300">
                                                                {refundStatus.reason}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mt-6">
                                                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Refund Policy</h4>
                                                <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc pl-5 space-y-1">
                                                    <li>Refund processed within 3–5 business days</li>
                                                    <li>Refund amount depends on cancellation timing</li>
                                                    <li>Bank charges may apply</li>
                                                </ul>
                                            </div>

                                            <div className="mt-4">
                                                <label htmlFor="refundReason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reason for Refund (Optional)</label>
                                                <textarea
                                                    id="refundReason"
                                                    rows="3"
                                                    className="shadow-sm focus:ring-[#99BC85] focus:border-[#99BC85] mt-1 block w-full sm:text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    value={reason}
                                                    onChange={(e) => setReason(e.target.value)}
                                                ></textarea>
                                            </div>
                                            <button
                                                onClick={handleRefundConfirm}
                                                disabled={!refundStatus.eligible}
                                                className={`mt-6 w-full py-3 rounded-lg font-semibold ${
                                                    refundStatus.eligible
                                                        ? 'bg-[#99BC85] text-white hover:bg-[#87a673] dark:bg-[#99BC85] dark:hover:bg-[#87a673] transition-colors'
                                                        : 'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                                }`}
                                            >
                                                Request Refund
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Back Button */}
                <div className="mt-6">
                    <button
                        onClick={() => setCurrentView('mytickets')}
                        className="flex items-center text-gray-600 dark:text-gray-300 hover:text-[#99BC85] dark:hover:text-[#99BC85] transition-colors"
                    >
                        <ArrowRight className="w-5 h-5 mr-2 rotate-180" />
                        Back to My Tickets
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Refund;