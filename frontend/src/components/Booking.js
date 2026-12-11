import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import LoadingPage from './LoadingPage';
import DarkModeToggle from './DarkModeToggle';
import PaymentGateway from './PaymentGateway';
import { apiCall } from '../utils/api';



const Booking = ({ setCurrentView, scheduleId, user }) => {
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [showPayment, setShowPayment] = useState(false);
    const [seatLayout, setSeatLayout] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [classPrices, setClassPrices] = useState({}); // Store prices by class_id
    const [bookingId, setBookingId] = useState(null);
    const [paymentTimer, setPaymentTimer] = useState(null);
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
    const [isLoading, setIsLoading] = useState(false);
    const [vehicleType, setVehicleType] = useState('train');

    // Check if user is logged in
    useEffect(() => {
        if (!user) {
            setError('Please log in to book tickets');
            setTimeout(() => {
                setCurrentView('login');
            }, 2000);
        }
    }, [user, setCurrentView]);

    // Fetch seat layout and prices
    useEffect(() => {
        async function fetchSeats() {
            if (!scheduleId) return;
            
            try {
                const response = await apiCall(`/api/tickets/schedule/${scheduleId}/classes`);
                
                // Transform the data to match the expected format
                const classes = response;
                let allSeats = [];
                const prices = {};
                
                classes.forEach(cls => {
                    // Store price for this class - convert string to number
                    const numericPrice = parseFloat(cls.price) || 0;
                    prices[cls.class_id] = numericPrice;
                    
                    // Transform seats to match expected format
                    cls.seats.forEach(seat => {
                        allSeats.push({
                            id: `${cls.class_id}-${seat.seat_number}`,
                            number: seat.seat_number,
                            classId: cls.class_id,
                            className: cls.name,
                            isBooked: seat.status === 'booked'
                        });
                    });
                });
                
                setSeatLayout(allSeats);
                setClassPrices(prices);
                
                // Get vehicle type from the first class (they should all be the same vehicle)
                if (classes.length > 0) {
                    // We'll need to get vehicle type from a separate call or infer it
                    setVehicleType('train'); // Default, can be enhanced later
                }
                
                setLoading(false);
            } catch (err) {
                console.error('Error fetching seats:', err);
                setError('Failed to load seat information');
                setLoading(false);
            }
        }
        
        fetchSeats();
    }, [scheduleId]);

    const toggleSeat = (seatId) => {
        setSelectedSeats(prev => {
            if (prev.includes(seatId)) {
                return prev.filter(id => id !== seatId);
            } else {
                return [...prev, seatId];
            }
        });
    };

    const getSeatColor = (seat) => {
        if (selectedSeats.includes(seat.id)) {
            return 'bg-[#99BC85] text-white';
        }
        if (seat.isBooked) {
            return 'bg-gray-400 text-white cursor-not-allowed';
        }
        return 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600';
    };

    const calculateTotalPrice = () => {
        return selectedSeats.reduce((total, seatId) => {
            const seat = seatLayout.find(s => s.id === seatId);
            const price = classPrices[seat?.classId];
            // Ensure price is a valid number, default to 0 if not
            const numericPrice = typeof price === 'number' && !isNaN(price) ? price : 0;
            return total + numericPrice;
        }, 0);
    };

    const handleConfirm = async () => {
        if (selectedSeats.length === 0) return;

        setIsLoading(true);
        setError(null);

        try {
            // Prepare seat data for backend
            const seatData = selectedSeats.map(seatId => {
                const seat = seatLayout.find(s => s.id === seatId);
                return {
                    seatNumber: seat.number,
                    classId: seat.classId,
                    price: classPrices[seat.classId]
                };
            });

            const bookingData = {
                scheduleId: scheduleId,
                selectedSeats: seatData
                // userId will be extracted from JWT token on backend
            };

            console.log('🚀 Sending booking request:', bookingData);

            // Create booking in backend
            const response = await apiCall(`/api/bookings/create`, {
                method: 'POST',
                body: JSON.stringify(bookingData),
            });

            console.log('📥 Full backend response:', response);
            console.log('✅ Response success:', response.success);
            console.log('🆔 Response bookingId:', response.bookingId);
            console.log('📊 Response type:', typeof response.bookingId);

            if (response.success) {
                console.log('✅ Setting bookingId in state:', response.bookingId);
                setBookingId(response.bookingId);
                
                // Store booking ID in localStorage for payment gateway
                localStorage.setItem('currentBookingId', response.bookingId);
                console.log('💾 Stored in localStorage:', localStorage.getItem('currentBookingId'));
                
                setShowPayment(true);
                console.log('💳 Setting showPayment to TRUE');
                startPaymentTimer();
                console.log('🎯 Payment flow initiated');
            } else {
                console.error('❌ Backend returned success: false');
                console.error('❌ Full response:', response);
                setError('Failed to create booking');
            }
        } catch (err) {
            console.error('💥 Booking error:', err);
            console.error('💥 Error message:', err.message);
            console.error('💥 Error stack:', err.stack);
            setError(err.message || 'Failed to create booking');
        } finally {
            setIsLoading(false);
        }
    };

    const startPaymentTimer = () => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handlePaymentTimeout();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        setPaymentTimer(timer);
    };

    const handlePaymentTimeout = async () => {
        try {
            // The backend will automatically cancel the booking after 5 minutes
            setError('Payment timeout - booking cancelled');
            setShowPayment(false);
            setSelectedSeats([]);
            setBookingId(null);
            setTimeLeft(300);
            // Clean up localStorage
            //localStorage.removeItem('currentBookingId');
        } catch (err) {
            console.error('Error handling payment timeout:', err);
        }
    };

    const handlePaymentSuccess = (paymentData) => {
        console.log('🎉 Payment successful!', paymentData);
        // Booking ID is already stored as 'currentBookingId'
        // The payment gateway will handle the redirect to confirmation page
        // This function is called when payment is successful
    };

    const handlePaymentFailure = (paymentData) => {
        setError('Payment failed - please try again');
        setShowPayment(false);
        setSelectedSeats([]);
        setBookingId(null);
        setTimeLeft(300);
        // Clean up localStorage
        localStorage.removeItem('currentBookingId');
    };

    const handlePaymentCancel = () => {
        setShowPayment(false);
        setSelectedSeats([]);
        setBookingId(null);
        setTimeLeft(300);
        // Clean up localStorage
        localStorage.removeItem('currentBookingId');
    };

    const handleLoadingComplete = () => {
        setIsLoading(false);
        setCurrentView('confirmation');
    };

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (paymentTimer) {
                clearInterval(paymentTimer);
            }
        };
    }, [paymentTimer]);

    // Only show loading page if we're actually processing something
    // Removed problematic LoadingPage that was causing premature navigation to confirmation
    // The booking process should show payment gateway, not jump to confirmation

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#99BC85] mx-auto"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading seat information...</p>
                </div>
            </div>
        );
    }

    if (error && !showPayment) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Error</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-[#99BC85] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#87a673] transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Book Your {vehicleType === 'train' ? 'Train' : vehicleType === 'bus' ? 'Bus' : 'Plane'} Ticket
                    </h1>
                    <DarkModeToggle />
                </div>

                <div className="max-w-6xl mx-auto">
                    {console.log('🔍 Render check - showPayment:', showPayment, 'bookingId:', bookingId)}
                    {showPayment ? (
                        <div className="text-center">
                            <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Payment Processing</h3>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">Please complete your payment within 5 minutes for {selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''}.</p>
                            
                            {/* Timer Display */}
                            <div className={`mb-4 p-4 rounded-lg border ${
                                timeLeft <= 60 
                                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' 
                                    : timeLeft <= 120 
                                        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                                        : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                            }`}>
                                <div className="text-center">
                                    <div className={`text-2xl font-bold ${
                                        timeLeft <= 60 
                                            ? 'text-red-600 dark:text-red-400' 
                                            : timeLeft <= 120 
                                                ? 'text-yellow-600 dark:text-yellow-400'
                                                : 'text-green-600 dark:text-green-400'
                                    }`}>
                                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                                    </div>
                                    <div className={`text-sm ${
                                        timeLeft <= 60 
                                            ? 'text-red-600 dark:text-red-400' 
                                            : timeLeft <= 120 
                                                ? 'text-yellow-600 dark:text-yellow-400'
                                                : 'text-green-600 dark:text-green-400'
                                    }`}>
                                        {timeLeft <= 60 ? '⚠️ Time running out!' : timeLeft <= 120 ? '⏰ Time running low' : 'Time remaining'}
                                    </div>
                                </div>
                            </div>

                            <div className="mb-4 p-4 bg-[#FAF1E6] dark:bg-gray-700 rounded-lg border border-[#E4EFE7] dark:border-gray-600">
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                                    <strong>Booking ID:</strong> {bookingId}
                                </p>
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                                    <strong>Selected Seats:</strong> {selectedSeats.map(seatId => {
                                        const seat = seatLayout.find(s => s.id === seatId);
                                        return seat?.number;
                                    }).join(', ')}
                                </p>
                                <p className="text-lg font-bold text-[#99BC85]">Total Amount: ৳{calculateTotalPrice().toLocaleString()}</p>
                            </div>

                            {/* SSL Payment Gateway Integration */}
                            <PaymentGateway
                                bookingId={bookingId}
                                amount={calculateTotalPrice()}
                                onSuccess={handlePaymentSuccess}
                                onFailure={handlePaymentFailure}
                                onCancel={handlePaymentCancel}
                            />
                        </div>
                    ) : !showPayment ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Seat Selection */}
                            <div className="lg:col-span-2">
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Select Your Seats</h2>
                                    
                                    {/* Seat Layout */}
                                    <div className="space-y-4">
                                        {Object.entries(classPrices).map(([classId, price]) => {
                                            const classSeats = seatLayout.filter(seat => seat.classId === parseInt(classId));
                                            const className = classSeats[0]?.className || `Class ${classId}`;
                                            
                                            return (
                                                <div key={classId} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                                                        {className} - ৳{price.toLocaleString()}
                                                    </h3>
                                                    <div className="grid grid-cols-4 gap-2">
                                                        {classSeats.map(seat => (
                                                            <button
                                                                key={seat.id}
                                                                onClick={() => toggleSeat(seat.id)}
                                                                disabled={seat.isBooked}
                                                                className={`p-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 font-semibold transition-colors ${getSeatColor(seat)}`}
                                                            >
                                                                {seat.number}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Booking Summary */}
                            <div className="lg:col-span-1">
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sticky top-8">
                                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Booking Summary</h2>
                                    
                                    {selectedSeats.length === 0 ? (
                                        <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                                            Select seats to see booking details
                                        </p>
                                    ) : (
                                        <div>
                                            <div className="space-y-3 mb-4">
                                                {selectedSeats.map(seatId => {
                                                    const seat = seatLayout.find(s => s.id === seatId);
                                                    const price = classPrices[seat?.classId] || 0;
                                                    return (
                                                        <div key={seatId} className="flex justify-between items-center">
                                                            <span className="text-gray-700 dark:text-gray-300">
                                                                Seat {seat?.number} ({seat?.className})
                                                            </span>
                                                            <span className="font-medium text-gray-900 dark:text-white">
                                                                ৳{price || 0}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <div className="border-t border-[#E4EFE7] dark:border-gray-600 pt-3">
                                                <div className="flex justify-between text-lg font-bold">
                                                    <span className="text-gray-900 dark:text-white">Total:</span>
                                                    <span className="text-[#99BC85]">৳{calculateTotalPrice().toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    {selectedSeats.length > 0 && (
                                        <div className="mt-4 p-3 bg-[#E4EFE7] dark:bg-gray-600 rounded-lg border border-[#99BC85] dark:border-[#99BC85]">
                                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                                <strong>Tip:</strong> Click on selected seats again to deselect them. You can select multiple seats for group booking.
                                            </p>
                                        </div>
                                    )}
                                    <button
                                        onClick={handleConfirm}
                                        disabled={selectedSeats.length === 0}
                                        className={`mt-6 w-full py-3 rounded-lg font-semibold transition-colors shadow-sm ${selectedSeats.length === 0
                                                ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                                : 'bg-[#99BC85] text-white hover:bg-[#87a673] dark:hover:bg-[#87a673]'
                                            }`}
                                    >
                                        {selectedSeats.length === 0
                                            ? 'Select at least one seat'
                                            : `Confirm ${selectedSeats.length} seat${selectedSeats.length > 1 ? 's' : ''} & Proceed to Payment`
                                        }
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default Booking;