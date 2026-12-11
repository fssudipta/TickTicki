import React from 'react';
import { CheckCircle, Train, Calendar, MapPin, Clock, User, CreditCard, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { apiCall } from '../utils/api';

const backendHost = process.env.REACT_APP_BACKEND_HOST;
const backendPort = process.env.REACT_APP_BACKEND_PORT || '3000';
const backendUrl = process.env.REACT_APP_BACKEND_URL;

const Confirmation = ({ setCurrentView }) => {
  const [bookingData, setBookingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to format dates to local timezone
  const formatLocalDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  };

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const bookingId = localStorage.getItem('currentBookingId');
        console.log('Confirmation page - bookingId from localStorage:', bookingId);
        
        if (!bookingId) {
          setError('No booking ID found');
          setLoading(false);
          return;
        }

        console.log('Fetching booking details for ID:', bookingId);
        const response = await apiCall(`/api/bookings/${bookingId}/ticket`, {
          method: 'GET'
        });
        console.log('Booking details response:', response);
        console.log('Booking details response.data:', response.data);
        setBookingData(response);
      } catch (err) {
        console.error('Error fetching booking details:', err);
        if (err.response) {
          setError(`Error: ${err.response.status} - ${err.response.data.message || err.response.statusText}`);
        } else if (err.request) {
          setError('Error: No response from server. Please check your internet connection or try again later.');
        } else {
          setError(`Error: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, []);

  // Cleanup function to remove booking ID when navigating away
  const handleNavigateAway = () => {
    localStorage.removeItem('currentBookingId');
    setCurrentView('home');
  };

  // Proper logout: remove tokens and redirect to login
  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setCurrentView('login');
  };

  const downloadBackendPDF = async () => {
    try {
      if (!bookingData) {
        alert('No booking data available');
        return;
      }
      const bookingId = bookingData.booking.booking_id;
      const token = localStorage.getItem('accessToken'); // use the correct token key
      const url = `${backendUrl}/api/bookings/${bookingId}/ticket/pdf`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch PDF.');
      }
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `ticket-${bookingId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF.');
    }
  };

  if (error) {
    return <div className="text-red-500 p-4 border border-red-500 rounded-md">Error: {error}</div>;
  }

  console.log('Rendering Confirmation component. bookingData:', bookingData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-900 dark:to-gray-800 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Booking Confirmed!</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">Your tickets have been successfully booked</p>
          
          <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg text-left">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Ticket Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Booking ID:</span>
                <span className="font-medium text-gray-900 dark:text-white">{bookingData?.booking?.booking_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Route:</span>
                <span className="font-medium text-gray-900 dark:text-white">{bookingData?.booking?.start_location} → {bookingData?.booking?.end_location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Vehicle:</span>
                <span className="font-medium text-gray-900 dark:text-white">{bookingData?.booking?.vehicle_type} ({bookingData?.booking?.registration_number})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Date:</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatLocalDate(bookingData?.booking?.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Status:</span>
                <span className="font-medium text-green-600 dark:text-green-400">{bookingData?.booking?.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Total Tickets:</span>
                <span className="font-medium text-gray-900 dark:text-white">{bookingData?.tickets?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Total Amount:</span>
                <span className="font-medium text-gray-900 dark:text-white">৳{bookingData?.tickets?.reduce((sum, ticket) => sum + parseFloat(ticket.final_price), 0)}</span>
              </div>
            </div>
          </div>
          
          {/* Ticket List */}
          {bookingData?.tickets && bookingData.tickets.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg text-left mt-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Individual Tickets</h3>
              <div className="space-y-3">
                {bookingData.tickets.map((ticket, index) => (
                  <div key={ticket.ticket_id} className="border border-gray-200 dark:border-gray-600 p-3 rounded">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-300">Ticket {index + 1}:</span>
                      <span className="font-medium text-gray-900 dark:text-white">Seat {ticket.seat_number} ({ticket.class_name})</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-300">Route:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{ticket.origin} → {ticket.destination}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-300">Price:</span>
                      <span className="font-medium text-gray-900 dark:text-white">৳{ticket.final_price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4 mt-6 justify-center">
            <button
              onClick={downloadBackendPDF}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 dark:hover:bg-blue-500 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download Ticket
            </button>
            <button
              onClick={handleNavigateAway}
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 dark:hover:bg-green-500 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Confirmation;