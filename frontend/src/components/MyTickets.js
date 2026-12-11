import React, { useState, useEffect } from 'react';
import { apiCall } from '../utils/api';
import { Ticket, Calendar, Clock, MapPin, ArrowRight, Filter, Search, Train, Bus, Plane, XCircle, CreditCard } from 'lucide-react';
import Refund from './Refund';
import PaymentGateway from './PaymentGateway';

const MyTickets = ({ user, setCurrentView }) => {
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refundTicket, setRefundTicket] = useState(null);
    const [showPayment, setShowPayment] = useState(false);
    const [currentBookingId, setCurrentBookingId] = useState(null);
    const [currentAmount, setCurrentAmount] = useState(0);
    const [pendingTimers, setPendingTimers] = useState({});

    
    const backendUrl = `/api/bookings/tickets/user`;
    
    // Debug backend URL
    console.log('=== MyTickets Debug ===');
    console.log('Full Backend URL:', backendUrl);
    console.log('Current window location:', window.location.href);
    console.log('Environment variables:', {
        REACT_APP_BACKEND_HOST: process.env.REACT_APP_BACKEND_HOST,
        REACT_APP_BACKEND_PORT: process.env.REACT_APP_BACKEND_PORT
    });

    // Timer effect for pending tickets (simplified since backend handles expired tickets)
    useEffect(() => {
        const timers = {};
        
        tickets.forEach(ticket => {
            if (ticket.status === 'pending' && ticket.booking_date) {
                const bookingTime = new Date(ticket.booking_date).getTime();
                const now = new Date().getTime();
                const timeDiff = now - bookingTime;
                const minutesElapsed = timeDiff / (1000 * 60);
                const timeRemaining = Math.max(0, 5 - minutesElapsed);
                
                if (timeRemaining > 0) {
                    timers[ticket.id] = setInterval(() => {
                        setTickets(prevTickets => 
                            prevTickets.map(t => {
                                if (t.id === ticket.id) {
                                    const currentTime = new Date().getTime();
                                    const elapsed = (currentTime - bookingTime) / (1000 * 60);
                                    const remaining = Math.max(0, 5 - elapsed);
                                    
                                    if (remaining <= 0) {
                                        // Ticket expired - remove from display
                                        console.log(`Ticket ${t.id} expired, removing from display`);
                                        return null;
                                    }
                                    
                                    return { ...t, timeRemaining: remaining };
                                }
                                return t;
                            }).filter(Boolean)
                        );
                    }, 1000);
                } else {
                    // Ticket already expired, remove from display
                    console.log(`Ticket ${ticket.id} already expired, removing from display`);
                    setTickets(prevTickets => prevTickets.filter(t => t.id !== ticket.id));
                }
            }
        });
        
        setPendingTimers(timers);
        
        return () => {
            Object.values(timers).forEach(timer => clearInterval(timer));
        };
    }, [tickets]);

    useEffect(() => {
        const fetchUserTickets = async () => {
            if (!user) {
                console.log('No user found, skipping ticket fetch');
                return;
            }

            // Debug user object structure
            console.log('User object structure:', {
                user: user,
                user_id: user.user_id,
                id: user.id,
                has_user_id: 'user_id' in user,
                has_id: 'id' in user,
                keys: Object.keys(user)
            });

            setLoading(true);
            try {
                console.log('Fetching tickets for user:', user);
                console.log('User ID:', user.user_id || user.id);
                console.log('Full API URL:', backendUrl);
                console.log('About to make API calls...');
                
                const ticketsData = await apiCall(backendUrl);
                console.log('Tickets data received:', ticketsData);
                
                // Debug booking dates
                if (Array.isArray(ticketsData)) {
                    ticketsData.forEach(ticket => {
                        const originalDate = new Date(ticket.booking_date);
                        const utcTime = originalDate.toISOString();
                        const localTime = originalDate.toLocaleString();
                        console.log('Ticket booking_date:', {
                            original: ticket.booking_date,
                            utcTime: utcTime,
                            localTime: localTime,
                            converted: formatBookingDateTime(ticket.booking_date),
                            userTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                            offset: originalDate.getTimezoneOffset()
                        });
                    });
                }
                
                setTickets(ticketsData);
                setError('');
            } catch (err) {
                console.error('Error fetching tickets:', err);
                // Handle different types of errors
                if (err.message.includes('404')) {
                    setError('User not found or no tickets available.');
                } else if (err.message.includes('500')) {
                    setError('Server error. Please try again later.');
                } else {
                    setError(`Failed to fetch tickets: ${err.message}`);
                }
                setTickets([]);
            } finally {
                setLoading(false);
            }
        };

        fetchUserTickets();
    }, [backendUrl]);

    const handleContinuePayment = async (bookingId) => {
        try {
            const response = await apiCall(
                `/api/bookings/continue-payment`,
                {
                    method: 'POST',
                    body: JSON.stringify({ bookingId }),
                }
            );

            if (response.success) {
                setCurrentBookingId(bookingId);
                setCurrentAmount(response.amount);
                setShowPayment(true);
            } else {
                setError('Failed to continue payment');
            }
        } catch (err) {
            console.error('Continue payment error:', err);
            setError(err.response?.data?.error || 'Failed to continue payment');
        }
    };

    const handlePaymentSuccess = () => {
        setShowPayment(false);
        setCurrentBookingId(null);
        setCurrentAmount(0);
        // Refresh tickets
        window.location.reload();
    };

    const handlePaymentFailure = () => {
        setShowPayment(false);
        setCurrentBookingId(null);
        setCurrentAmount(0);
        setError('Payment failed. Please try again.');
    };

    const handlePaymentCancel = () => {
        setShowPayment(false);
        setCurrentBookingId(null);
        setCurrentAmount(0);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'completed':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
            case 'cancelled':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
        }
    };

    const getVehicleIcon = (vehicleType) => {
        switch (vehicleType?.toLowerCase()) {
            case 'train':
                return <Train className="w-5 h-5 text-white" />;
            case 'bus':
                return <Bus className="w-5 h-5 text-white" />;
            case 'plane':
                return <Plane className="w-5 h-5 text-white" />;
            default:
                return <Ticket className="w-5 h-5 text-white" />;
        }
    };

    const filteredTickets = tickets.filter(ticket => {
        const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
        const matchesSearch = (ticket.class_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.from_location.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.to_location.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        });
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '';
        
        // Parse the date string (should now be in UTC format from backend)
        const date = new Date(dateString);
        
        // Check if the date is valid
        if (isNaN(date.getTime())) {
            return 'Invalid date';
        }
        
        // Convert to local timezone
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        });
    };

    const formatBookingDateTime = (dateString) => {
        // Create date from UTC string - JavaScript automatically converts to local time
        const date = new Date(dateString);
        
        // Check if the date is valid
        if (isNaN(date.getTime())) {
            return 'Invalid date';
        }
        
        // JavaScript automatically converts UTC to local timezone
        // No manual timezone adjustment needed
        console.log('Timezone conversion:', {
            original: dateString,
            utcTime: date.toISOString(),
            localTime: date.toLocaleString(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            offset: date.getTimezoneOffset()
        });
        
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const formatTimeRemaining = (timeRemaining) => {
        const minutes = Math.floor(timeRemaining);
        const seconds = Math.floor((timeRemaining - minutes) * 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    if (refundTicket) {
        return <Refund user={user} ticket={refundTicket} setCurrentView={() => setRefundTicket(null)} />;
    }

    if (showPayment) {
        return (
            <PaymentGateway
                bookingId={currentBookingId}
                amount={currentAmount}
                onSuccess={handlePaymentSuccess}
                onFailure={handlePaymentFailure}
                onCancel={handlePaymentCancel}
            />
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Tickets</h1>
                    <p className="text-gray-600 dark:text-gray-300">Manage and view your travel bookings</p>
                </div>

                {/* Filters */}
                <div className="bg-[#FDFAF6] dark:bg-gray-800 rounded-2xl shadow-xl border border-[#E4EFE7] dark:border-gray-700 p-6 mb-6">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <Filter className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="border border-[#E4EFE7] dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85]"
                            >
                                <option value="all">All Tickets</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>

                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search vehicles, routes..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85]"
                            />
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#99BC85] mx-auto mb-4"></div>
                        <p className="text-gray-600 dark:text-gray-300">Loading your tickets...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="text-center py-12">
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
                            <p className="text-red-600 dark:text-red-400">{error}</p>
                        </div>
                    </div>
                )}

                {/* Tickets List */}
                {!loading && !error && (
                    <div className="space-y-6">
                        {filteredTickets.length === 0 ? (
                            <div className="text-center py-12">
                                <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No tickets found</h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    {tickets.length === 0 ? "You haven't booked any tickets yet" : "Try adjusting your filters or search terms"}
                                </p>
                            </div>
                        ) : (
                            filteredTickets.map((ticket) => (
                                <div key={ticket.id} className="bg-[#FDFAF6] dark:bg-gray-800 rounded-xl shadow-md border border-[#E4EFE7] dark:border-gray-700 overflow-hidden">
                                    <div className="p-6">
                                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                            {/* Ticket Info */}
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 bg-gradient-to-br from-[#99BC85] to-[#87a673] rounded-full flex items-center justify-center">
                                                            {getVehicleIcon(ticket.vehicle_type)}
                                                        </div>
                                                        <div>
                                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                                {ticket.class_name || `${ticket.vehicle_type} Service`}
                                                            </h3>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                Ticket #{ticket.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(ticket.status)}`}>
                                                            {ticket.status ? ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1) : 'Confirmed'}
                                                        </span>
                                                        {ticket.status === 'pending' && ticket.timeRemaining && (
                                                            <div className="flex items-center space-x-1 text-yellow-600 dark:text-yellow-400">
                                                                <Clock className="w-4 h-4" />
                                                                <span className="text-sm font-medium">
                                                                    {formatTimeRemaining(ticket.timeRemaining)}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Route Information */}
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                                    <div className="flex items-center space-x-2">
                                                        <MapPin className="w-4 h-4 text-gray-400" />
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">From</p>
                                                            <p className="font-medium text-gray-900 dark:text-white">{ticket.from_location}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-center">
                                                        <ArrowRight className="w-5 h-5 text-[#99BC85]" />
                                                        <div className="ml-2">
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">Vehicle</p>
                                                            <p className="font-medium text-gray-900 dark:text-white capitalize">{ticket.vehicle_type || 'N/A'}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center space-x-2">
                                                        <MapPin className="w-4 h-4 text-gray-400" />
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">To</p>
                                                            <p className="font-medium text-gray-900 dark:text-white">{ticket.to_location}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Date and Time */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                    <div className="flex items-center space-x-2">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">Journey Date</p>
                                                            <p className="font-medium text-gray-900 dark:text-white">{formatDate(ticket.date)}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center space-x-2">
                                                        <Clock className="w-4 h-4 text-gray-400" />
                                                        <div>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">Departure</p>
                                                            <p className="font-medium text-gray-900 dark:text-white">
                                                                {ticket.departure ? new Date(`2000-01-01T${ticket.departure}`).toLocaleTimeString('en-US', { 
                                                                    hour: '2-digit', 
                                                                    minute: '2-digit',
                                                                    hour12: true 
                                                                }) : 'Time not specified'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Ticket Details */}
                                            <div className="lg:ml-6 lg:w-64">
                                                <div className="bg-[#E4EFE7] dark:bg-gray-700 rounded-lg p-4 space-y-3">
                                                    {ticket.seats_left !== undefined && (
                                                        <div className="flex justify-between">
                                                            <span className="text-sm text-gray-500 dark:text-gray-400">Seats Left</span>
                                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{ticket.seats_left}</span>
                                                        </div>
                                                    )}
                                                    {ticket.route && (
                                                        <div className="flex justify-between">
                                                            <span className="text-sm text-gray-500 dark:text-gray-400">Route</span>
                                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{ticket.route}</span>
                                                        </div>
                                                    )}
                                                    {ticket.booking_date && (
                                                        <div className="flex justify-between">
                                                            <span className="text-sm text-gray-500 dark:text-gray-400">Booked</span>
                                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {formatBookingDateTime(ticket.booking_date)}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="border-t border-[#99BC85]/20 dark:border-gray-600 pt-3">
                                                        <div className="flex justify-between items-center mb-3">
                                                            <span className="text-sm font-medium text-gray-900 dark:text-white">Total</span>
                                                            <span className="text-lg font-bold text-[#99BC85]">৳{ticket.price}</span>
                                                        </div>
                                                        {ticket.status === 'confirmed' && (
                                                            <button
                                                                onClick={() => setRefundTicket(ticket)}
                                                                className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                                <span>Request Refund</span>
                                                            </button>
                                                        )}
                                                        {ticket.status === 'pending' && ticket.timeRemaining && ticket.timeRemaining > 0 && (
                                                            <button
                                                                onClick={() => handleContinuePayment(ticket.booking_id)}
                                                                className="w-full bg-[#99BC85] hover:bg-[#87a673] text-white py-2 px-4 rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                                                            >
                                                                <CreditCard className="w-4 h-4" />
                                                                <span>Continue Payment</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyTickets;