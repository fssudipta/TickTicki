// App.jsx
import React, { useState, useEffect } from 'react';
import { apiCall } from './utils/api';
import Header from './components/Header';
import Home from './components/Home';
import LoginForm from './components/LoginForm';
import SignUpForm from './components/SignUpForm';
import Schedule from './components/Schedule';
import Booking from './components/Booking';
import Confirmation from './components/Confirmation';
import MyTickets from './components/MyTickets';
import MainProfile from './components/MainProfile';
import EditProfileForm from './components/EditProfileForm';
import Refund from './components/Refund';
import AdminDashboard from './components/AdminDashboard';
import NoticePanel from './components/NoticePanel';
import MonthlyReport from './components/MonthlyReport';
import RefundManagement from './components/RefundManagement';

const App = () => {
  const [currentView, setCurrentView] = useState('home');
  
  // Debug view changes
  useEffect(() => {
    console.log('🔄 View changed to:', currentView);
    if (currentView === 'confirmation') {
      console.log('🚨 CONFIRMATION VIEW ACTIVATED');
      console.log('🚨 Stack trace:', new Error().stack);
    }
  }, [currentView]);
  const [user, setUser] = useState(null);
  const [isDark, setIsDark] = useState(() => {
    // Initialize dark mode from localStorage
    const savedDarkMode = localStorage.getItem('darkMode');
    return savedDarkMode ? JSON.parse(savedDarkMode) : false;
  });
  const [selectedScheduleId, setSelectedScheduleId] = useState(null);
  const [ticketData, setTicketData] = useState(null);
  const [selectedTicketForRefund, setSelectedTicketForRefund] = useState(null);
  const [notices, setNotices] = useState([]);
  const [refunds, setRefunds] = useState([]);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          setUser(null);
          return;
        }

        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/auth/profile`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          }
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.data.user);
        } else {
          // User not authenticated, clear any stale data
          setUser(null);
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setUser(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    };

    checkAuthStatus();
  }, []);

  // Fetch notices (manual on mount, auto every 10s)
  useEffect(() => {
    let isMounted = true;
    const fetchNotices = async () => {
      try {
        const data = await apiCall('/api/notices');
        if (data.success && isMounted) {
          setNotices(data.notices);
        }
      } catch (error) {
        console.error('Error fetching notices:', error);
      }
    };

    fetchNotices();
    const interval = setInterval(fetchNotices, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Fetch refunds
  useEffect(() => {
    const fetchRefunds = async () => {
      try {
        const data = await apiCall('/api/admin/pending-refunds');
        if (data.success) {
          setRefunds(data.refunds);
        }
      } catch (error) {
        console.error('Error fetching refunds:', error);
      }
    };

    if (user?.isAdmin) {
      fetchRefunds();
    }
  }, [user]);

  // Handle URL parameters for payment redirects
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const view = urlParams.get('view');
    const bookingId = urlParams.get('booking_id');
    const transactionId = urlParams.get('transaction_id');
    const status = urlParams.get('status');

    console.log('🔗 App.js URL params check:', { view, bookingId, transactionId, status });
    console.log('🔗 Current URL:', window.location.href);

    if (view === 'confirmation' && bookingId && status === 'success') {
      console.log('✅ URL redirect to confirmation triggered');
      // Store booking ID for confirmation component
      localStorage.setItem('currentBookingId', bookingId);
      if (transactionId) {
        localStorage.setItem('transactionId', transactionId);
      }
      
      // Set view to confirmation
      setCurrentView('confirmation');
      
      // Clean up URL parameters
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  // Apply dark mode to document and persist to localStorage
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    // Persist dark mode preference
    localStorage.setItem('darkMode', JSON.stringify(isDark));
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark(prev => !prev);
  };

  const handleLogout = async () => {
    // Clear tokens from localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    // Reset app state
    setUser(null);
    setCurrentView('home');
  };

  const addNotice = async (notice) => {
    try {
      const data = await apiCall('/api/admin/notices', {
        method: 'POST',
        body: JSON.stringify(notice),
      });
      if (data.success) {
        // After posting, fetch the full updated notice list for consistency
        const refreshed = await apiCall('/api/notices');
        if (refreshed.success) {
          setNotices(refreshed.notices);
        }
      }
    } catch (error) {
      console.error('Error adding notice:', error);
    }
  };

  const deleteNotice = async (id) => {
    try {
      await apiCall(`/api/admin/notices/${id}`, {
        method: 'DELETE',
      });
      setNotices(notices.filter((notice) => notice.id !== id));
    } catch (error) {
      console.error('Error deleting notice:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 transition-colors duration-300">
      <Header 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        user={user} 
        setUser={setUser}
        isDark={isDark}
        toggleDarkMode={toggleDarkMode}
        onLogout={handleLogout}
      />
      <main className="flex-grow">
        {currentView === 'home' && (
          <Home 
            user={user} 
            setCurrentView={setCurrentView} 
            isDark={isDark}
            toggleDarkMode={toggleDarkMode}
            notices={notices}
          />
        )}
        
        {currentView === 'refund-management' && (
          <RefundManagement setCurrentView={setCurrentView} />
        )}
        {currentView === 'login' && <LoginForm setCurrentView={setCurrentView} setUser={setUser} />}
        {currentView === 'signup' && <SignUpForm setCurrentView={setCurrentView} setUser={setUser} />}
        {currentView === 'schedule' && <Schedule setCurrentView={setCurrentView} setSelectedScheduleId={setSelectedScheduleId} />}
        {currentView === 'booking' && selectedScheduleId && <Booking setCurrentView={setCurrentView} scheduleId={selectedScheduleId} user={user} />}
        {currentView === 'confirmation' && <Confirmation setCurrentView={setCurrentView} ticketData={ticketData}/>}
        {currentView === 'mytickets' && <MyTickets user={user} setCurrentView={setCurrentView} setSelectedTicketForRefund={setSelectedTicketForRefund} />}
        {currentView === 'profile' && <MainProfile userData={user} setCurrentView={setCurrentView} isDark={isDark} />}
        {currentView === 'editProfile' && <EditProfileForm userData={user} setUser={setUser} setCurrentView={setCurrentView} isDark={isDark} isAdminEdit={user?.isAdmin} />}
        {currentView === 'refund' && <Refund user={user} ticket={selectedTicketForRefund} setCurrentView={setCurrentView} isDark={isDark} />}
        {currentView === 'admin' && <AdminDashboard user={user} setCurrentView={setCurrentView} notices={notices} refundRequests={refunds} />}
        {currentView === 'monthly-report' && <MonthlyReport setCurrentView={setCurrentView} />}
        {currentView === 'notice-panel' && <NoticePanel user={user} setCurrentView={setCurrentView} notices={notices} addNotice={addNotice} deleteNotice={deleteNotice} isAdmin={user?.isAdmin} />}
        {currentView === 'notices' && <NoticePanel user={user} setCurrentView={setCurrentView} notices={notices} addNotice={addNotice} deleteNotice={deleteNotice} isAdmin={user?.isAdmin} />}
      </main>
      <footer className="bg-gray-100 dark:bg-gray-800 py-4 text-center text-gray-600 dark:text-gray-300 transition-colors duration-300">
        <p>&copy; 2025 TickTicki. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;