import React, { useState } from 'react';
import DarkModeToggle from './DarkModeToggle'; 
import { User, Train, ChevronDown, Ticket, Settings, LogOut, Shield, BarChart3, Bell } from 'lucide-react';

const Header = ({ user, setCurrentView, setUser, isDark, toggleDarkMode }) => {
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const handleProfileAction = async (action) => {
    setIsProfileDropdownOpen(false);
    if (action === 'tickets') {
      setCurrentView('mytickets');
    } else if (action === 'profile') {
      setCurrentView('profile');
    } else if (action === 'admin-dashboard') {
      setCurrentView('admin');
    } else if (action === 'notice-panel') {
      setCurrentView('notice-panel');
    } else if (action === 'logout') {
      // Token-based logout: remove tokens from storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
      setCurrentView('home');
    }
  };

  const isAdmin = user?.isAdmin || user?.role === 'admin';

  // Debug: Log user object to see what properties are available
  console.log('=== Header Debug ===');
  console.log('User object:', user);
  console.log('User keys:', user ? Object.keys(user) : 'No user');
  console.log('isAdmin check:', isAdmin);
  console.log('user?.isAdmin:', user?.isAdmin);
  console.log('user?.role:', user?.role);
  console.log('user?.email:', user?.email);
  //console.log('Admin emails:', adminEmails);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-200 dark:bg-gray-900/95 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div 
            className="flex items-center space-x-3 cursor-pointer"
            onClick={() => setCurrentView(isAdmin ? 'admin' : 'home')}
          >
            <div className={`w-10 h-10 bg-gradient-to-br ${
              isAdmin ? 'from-red-400 to-red-600' : 'from-green-400 to-green-600'
            } rounded-full flex items-center justify-center`}>
              {isAdmin ? (
                <Shield className="w-6 h-6 text-white" />
              ) : (
                <Train className="w-6 h-6 text-white" />
              )}
            </div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">TickTicki</h1>
              {isAdmin && (
                <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 text-xs font-medium rounded-full">
                  ADMIN
                </span>
              )}
            </div>
          </div>

          <nav className="flex items-center space-x-6">
            {user ? (
              <>
                {/* Admin Navigation */}
                {isAdmin ? (
                  <>
                    <button
                      onClick={() => setCurrentView('admin')}
                      className="text-gray-700 hover:text-red-600 transition-colors dark:text-gray-300 dark:hover:text-red-400 flex items-center space-x-1"
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span className="hidden sm:block">Dashboard</span>
                    </button>
                    <button
                      onClick={() => setCurrentView('notice-panel')}
                      className="text-gray-700 hover:text-red-600 transition-colors dark:text-gray-300 dark:hover:text-red-400 flex items-center space-x-1"
                    >
                      <Bell className="w-4 h-4" />
                      <span className="hidden sm:block">Notices</span>
                    </button>
                  </>
                ) : (
                  /* Regular User Navigation */
                  <button
                    onClick={() => setCurrentView('schedule')}
                    className="text-gray-700 hover:text-green-600 transition-colors dark:text-gray-300 dark:hover:text-green-400"
                  >
                    Schedule
                  </button>
                )}
                
                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={toggleProfileDropdown}
                    className={`flex items-center space-x-2 text-gray-700 transition-colors dark:text-gray-300 ${
                      isAdmin 
                        ? 'hover:text-red-600 dark:hover:text-red-400' 
                        : 'hover:text-green-600 dark:hover:text-green-400'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      {isAdmin ? (
                        <Shield className="w-5 h-5 text-red-500" />
                      ) : (
                        <User className="w-5 h-5" />
                      )}
                      <span className="hidden sm:block">{user.name}</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                      {isAdmin ? (
                        /* Admin Dropdown Items */
                        <>
                          <button
                            onClick={() => handleProfileAction('admin-dashboard')}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <BarChart3 className="w-4 h-4 mr-3" />
                            Admin Dashboard
                          </button>
                          <button
                            onClick={() => handleProfileAction('notice-panel')}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <Bell className="w-4 h-4 mr-3" />
                            Notice Panel
                          </button>
                          <button
                            onClick={() => handleProfileAction('profile')}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <Settings className="w-4 h-4 mr-3" />
                            Admin Profile
                          </button>
                        </>
                      ) : (
                        /* Regular User Dropdown Items */
                        <>
                          <button
                            onClick={() => handleProfileAction('tickets')}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <Ticket className="w-4 h-4 mr-3" />
                            My Tickets
                          </button>
                          <button
                            onClick={() => handleProfileAction('profile')}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <Settings className="w-4 h-4 mr-3" />
                            My Profile
                          </button>
                        </>
                      )}
                      
                      <hr className="my-1 border-gray-200 dark:border-gray-600" />
                      <button
                        onClick={() => handleProfileAction('logout')}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setCurrentView('login')}
                  className="text-gray-700 hover:text-green-600 transition-colors dark:text-gray-300 dark:hover:text-green-400"
                >
                  Login
                </button>
                <button
                  onClick={() => setCurrentView('signup')}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Dark Mode Toggle */}
            <DarkModeToggle isDark={isDark} toggleDarkMode={toggleDarkMode} />
          </nav>
        </div>
      </div>
      
      {/* Click outside to close dropdown */}
      {isProfileDropdownOpen && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setIsProfileDropdownOpen(false)}
        />
      )}
    </header>
  );
};

export default Header;