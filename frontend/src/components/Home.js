import React, { useState } from 'react';
import { Calendar, CreditCard, Clock, Shield, MapPin, User, LogOut, CheckCircle, Train, Bus, Plane, AlertTriangle, X } from 'lucide-react';
import Header from './Header'; 

const Home = ({ 
    user = null, 
    setCurrentView = () => {}, 
    setUser = () => {}, 
    isDark = false, 
    toggleDarkMode = () => {},
    notices = [] // Add notices prop
}) => {
    const [dismissedNotices, setDismissedNotices] = useState([]);

    const handleDismissNotice = (noticeId) => {
        setDismissedNotices([...dismissedNotices, noticeId]);
    };

    const visibleNotices = notices.filter(notice => !dismissedNotices.includes(notice.id));

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#FDFAF6] to-[#FAF1E6] dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
            {/* Main Content - Added padding-top to account for sticky header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-6">
                {/* Important Notices Section */}
                {visibleNotices.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                            <AlertTriangle className="w-6 h-6 text-yellow-600 mr-2" />
                            Important Notices
                        </h2>
                        <div className="space-y-3">
                            {visibleNotices.slice(0, 3).map(notice => (
                                <div key={notice.id} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 shadow-md">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start flex-1">
                                            <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 text-sm">
                                                    {notice.route}
                                                </h3>
                                                <p className="text-yellow-700 dark:text-yellow-200 mt-1 text-sm">
                                                    {notice.message}
                                                </p>
                                                <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
                                                    Posted: {new Date(new Date(notice.date).getTime() + (6 * 60 * 60 * 1000)).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', hour12 : true })}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDismissNotice(notice.id)}
                                            className="text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-200 ml-2 flex-shrink-0"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {visibleNotices.length > 3 && (
                                <div className="text-center">
                                    <button 
                                        onClick={() => setCurrentView('notices')}
                                        className="text-yellow-700 dark:text-yellow-300 hover:text-yellow-900 dark:hover:text-yellow-100 text-sm font-medium underline"
                                    >
                                        View {visibleNotices.length - 3} more notices
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Welcome to TickTicki</h2>
                    <p className="text-xl text-gray-600 dark:text-gray-300">
                        Your complete e-ticketing platform for Train, Bus & Flight bookings in Bangladesh
                    </p>
                </div>

                {/* Transportation Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-12">
                    <div 
                        className="bg-[#E4EFE7]/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 group cursor-pointer border border-[#99BC85]/20 dark:border-gray-700"
                        onClick={() => setCurrentView('schedule')}
                    >
                        <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:bg-[#99BC85]/30 dark:group-hover:bg-[#99BC85]/40">
                            <Train className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Train Tickets</h3>
                        <p className="text-gray-600 dark:text-gray-300 text-sm">Book train tickets across Bangladesh with real-time availability</p>
                    </div>
                    <div 
                        className="bg-[#E4EFE7]/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 group cursor-pointer border border-[#99BC85]/20 dark:border-gray-700"
                        onClick={() => setCurrentView('schedule')}
                    >
                        <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:bg-[#99BC85]/30 dark:group-hover:bg-[#99BC85]/40">
                            <Bus className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Bus Tickets</h3>
                        <p className="text-gray-600 dark:text-gray-300 text-sm">Find and book bus tickets from premium operators nationwide</p>
                    </div>
                    <div 
                        className="bg-[#E4EFE7]/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 group cursor-pointer border border-[#99BC85]/20 dark:border-gray-700"
                        onClick={() => setCurrentView('schedule')}
                    >
                        <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:bg-[#99BC85]/30 dark:group-hover:bg-[#99BC85]/40">
                            <Plane className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Flight Tickets</h3>
                        <p className="text-gray-600 dark:text-gray-300 text-sm">Book domestic and international flights at competitive prices</p>
                    </div>
                </div>

                {/* Feature Cards */}
                <div className="bg-[#FDFAF6]/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-4xl mx-auto transition-all duration-300 hover:shadow-2xl border border-[#99BC85]/20 dark:border-gray-700">
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="text-center group">
                            <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#99BC85]/30 dark:group-hover:bg-[#99BC85]/40">
                                <Clock className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Easy Booking</h3>
                            <p className="text-gray-600 dark:text-gray-300">Book your tickets in just a few clicks with our user-friendly interface</p>
                        </div>
                        <div className="text-center group">
                            <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#99BC85]/30 dark:group-hover:bg-[#99BC85]/40">
                                <Shield className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Secure Payment</h3>
                            <p className="text-gray-600 dark:text-gray-300">Pay safely with bKash, Nagad, Rocket, or international cards</p>
                        </div>
                        <div className="text-center group">
                            <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#99BC85]/30 dark:group-hover:bg-[#99BC85]/40">
                                <CheckCircle className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Instant Confirmation</h3>
                            <p className="text-gray-600 dark:text-gray-300">Get your e-tickets confirmed immediately via SMS and email</p>
                        </div>
                    </div>

                    {/* CTA Button */}
                    <div className="mt-8 flex justify-center">
                        <button
                            onClick={() => (user ? setCurrentView('schedule') : setCurrentView('login'))}
                            className="bg-[#99BC85] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#7DA572] transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                        >
                            {user ? 'Book Tickets Now' : 'Get Started'}
                        </button>
                    </div>
                </div>

                {/* Route Info Section */}
                <div className="mt-12 grid md:grid-cols-3 gap-8">
                    <div className="bg-[#FAF1E6]/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-[#99BC85]/20 dark:border-gray-700">
                        <div className="flex items-center mb-3">
                            <MapPin className="w-5 h-5 text-[#99BC85] dark:text-[#99BC85] mr-2" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Popular Train Routes</h3>
                        </div>
                        <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                            <li>• Dhaka → Chittagong</li>
                            <li>• Dhaka → Sylhet</li>
                            <li>• Dhaka → Rajshahi</li>
                            <li>• Chittagong → Sylhet</li>
                        </ul>
                    </div>
                    <div className="bg-[#FAF1E6]/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-[#99BC85]/20 dark:border-gray-700">
                        <div className="flex items-center mb-3">
                            <Bus className="w-5 h-5 text-[#99BC85] dark:text-[#99BC85] mr-2" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Popular Bus Routes</h3>
                        </div>
                        <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                            <li>• Dhaka → Cox's Bazar</li>
                            <li>• Dhaka → Khulna</li>
                            <li>• Chittagong → Dhaka</li>
                            <li>• Sylhet → Dhaka</li>
                        </ul>
                    </div>
                    <div className="bg-[#FAF1E6]/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-[#99BC85]/20 dark:border-gray-700">
                        <div className="flex items-center mb-3">
                            <Plane className="w-5 h-5 text-[#99BC85] dark:text-[#99BC85] mr-2" />
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Flight Destinations</h3>
                        </div>
                        <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                            <li>• Dhaka → Dubai</li>
                            <li>• Dhaka → Kolkata</li>
                            <li>• Chittagong → Dhaka</li>
                            <li>• Sylhet → Dhaka</li>
                        </ul>
                    </div>
                </div>

                {/* Why Choose Us Section */}
                <div className="mt-12 bg-gradient-to-r from-[#E4EFE7] to-[#FAF1E6] dark:from-gray-800 dark:to-gray-700 rounded-2xl p-8 border border-[#99BC85]/20 dark:border-gray-700">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Why Choose TickTicki?</h3>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Clock className="w-6 h-6 text-[#99BC85] dark:text-[#99BC85]" />
                            </div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">24/7 Support</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Round the clock customer service</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                <CheckCircle className="w-6 h-6 text-[#99BC85] dark:text-[#99BC85]" />
                            </div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Real-time Updates</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Live seat availability & schedules</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                <CreditCard className="w-6 h-6 text-[#99BC85] dark:text-[#99BC85]" />
                            </div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Multiple Payment</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Various payment options available</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Shield className="w-6 h-6 text-[#99BC85] dark:text-[#99BC85]" />
                            </div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Secure Booking</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Safe and encrypted transactions</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;