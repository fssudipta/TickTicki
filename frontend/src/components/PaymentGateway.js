import React, { useState, useEffect } from 'react';
import { CreditCard, Lock, AlertCircle, CheckCircle, XCircle, Loader } from 'lucide-react';
import { apiCall } from '../utils/api';



const PaymentGateway = ({ bookingId, amount, onSuccess, onFailure, onCancel }) => {
    const [paymentStatus, setPaymentStatus] = useState('initializing'); // initializing, processing, success, failed
    const [paymentUrl, setPaymentUrl] = useState(null);
    const [error, setError] = useState(null);
    const [transactionId, setTransactionId] = useState(null);

    useEffect(() => {
        initializePayment();
    }, [bookingId, amount]);

    const initializePayment = async () => {
        try {
            setPaymentStatus('initializing');
            setError(null);

            // Get booking ID from localStorage since it might be lost after redirect
            const storedBookingId = localStorage.getItem('currentBookingId') || bookingId;
            
            // Check if we have a valid booking ID
            if (!storedBookingId) {
                setError('No booking ID found. Please try creating a new booking.');
                setPaymentStatus('failed');
                return;
            }

            const response = await apiCall(
                `/api/payments/initialize`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        bookingId: parseInt(storedBookingId), // Ensure it's a number
                        amount: amount,
                        currency: 'BDT'
                    })
                }
            );

            if (response.success) {
                if (response.payment_url && response.transaction_id) {
                    setPaymentUrl(response.payment_url);
                    setTransactionId(response.transaction_id);
                    setPaymentStatus('processing');
                    
                    // Redirect directly to SSL payment gateway (no popup)
                    window.location.href = response.payment_url;
                } else {
                    throw new Error('Payment initialization successful but missing payment details.');
                }
            } else {
                throw new Error(response.error || 'Failed to initialize payment');
            }

        } catch (error) {
            console.error('Payment initialization error:', error);
            
            // Handle specific error types
            if (error.message.includes('401')) {
                setError('Authentication required. Please log in again to proceed with payment.');
            } else if (error.message.includes('404')) {
                setError('Booking not found. Please try creating a new booking.');
            } else if (error.message.includes('408')) {
                setError('Payment timeout. Please try booking again.');
            } else if (error.message.includes('500')) {
                setError(error.message || 'Payment gateway error. Please try again later.');
            } else {
                setError(error.message || 'Payment initialization failed. Please try again.');
            }
            
            setPaymentStatus('failed');
            return; // Prevent any further execution
        }
    };

    const handleRetry = () => {
        setPaymentStatus('initializing');
        setError(null);
        initializePayment();
    };

    const handleCancel = () => {
        setPaymentStatus('cancelled');
        onCancel && onCancel();
    };

    const renderPaymentStatus = () => {
        switch (paymentStatus) {
            case 'initializing':
                return (
                    <div className="text-center">
                        <Loader className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-spin" />
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Initializing Payment Gateway
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300">
                            Please wait while we connect to the secure payment gateway...
                        </p>
                    </div>
                );

            case 'processing':
                return (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CreditCard className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Payment Gateway Ready
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                            A new window has opened for secure payment processing.
                        </p>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                            <div className="flex items-center justify-center space-x-2 text-blue-700 dark:text-blue-300">
                                <Lock className="w-4 h-4" />
                                <span className="text-sm font-medium">SSL Secured Payment</span>
                            </div>
                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 text-center">
                                Your payment information is encrypted and secure
                            </p>
                        </div>
                        <div className="mt-4 space-y-2">
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                <strong>Transaction ID:</strong> {transactionId}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                <strong>Amount:</strong> ৳{amount.toLocaleString()}
                            </p>
                        </div>
                        <button
                            onClick={handleCancel}
                            className="mt-4 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                        >
                            Cancel Payment
                        </button>
                    </div>
                );

            case 'success':
                return (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Payment Successful!
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                            Your payment has been processed successfully.
                        </p>
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                            <p className="text-sm text-green-700 dark:text-green-300">
                                <strong>Transaction ID:</strong> {transactionId}
                            </p>
                            <p className="text-sm text-green-700 dark:text-green-300">
                                <strong>Amount:</strong> ৳{amount.toLocaleString()}
                            </p>
                        </div>
                    </div>
                );

            case 'failed':
                return (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Payment Failed
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                            {error || 'Your payment could not be processed.'}
                        </p>
                        <div className="space-y-3">
                            <button
                                onClick={handleRetry}
                                className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={handleCancel}
                                className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                );

            case 'cancelled':
                return (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertCircle className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            Payment Cancelled
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                            You cancelled the payment process.
                        </p>
                        <button
                            onClick={handleRetry}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Secure Payment
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                    Complete your booking with our secure payment gateway
                </p>
            </div>

            {renderPaymentStatus()}

            {error && paymentStatus !== 'failed' && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <div className="flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                        <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentGateway; 