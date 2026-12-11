import React, { useState } from 'react';
import {
    Calendar, CreditCard, Clock, Shield, MapPin, User, LogOut, CheckCircle,
    Train, Bus, Plane, AlertTriangle, X, Mail, Phone, HelpCircle, MapPin as MapPinIcon,
    Facebook, Twitter, Instagram, Globe, ArrowRight, Award, Users, Star, TrendingUp, Linkedin
} from 'lucide-react';
import Header from './Header';

const Home = ({
    user = null,
    setCurrentView = () => { },
    setUser = () => { },
    isDark = false,
    toggleDarkMode = () => { },
    notices = []
}) => {
    const [dismissedNotices, setDismissedNotices] = useState([]);
    const [activeTab, setActiveTab] = useState('home'); // 'home', 'contact', 'faq'
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

    const handleDismissNotice = (noticeId) => {
        setDismissedNotices([...dismissedNotices, noticeId]);
    };

    const visibleNotices = notices.filter(notice => !dismissedNotices.includes(notice.id));

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        alert('Message sent! We will contact you soon.');
        setForm({ name: '', email: '', subject: '', message: '' });
    };

    return (
        <div className={`min-h-screen flex flex-col bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 transition-colors duration-300`}>

            {/* Notices Section */}
            {visibleNotices.length > 0 && (
                <div className="mb-15">
                    <div className="flex items-center mb-6 px-4">
                        <AlertTriangle className="w-10 h-6 text-yellow-600 mr-3" />
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Service Updates</h2>
                    </div>

                    <div className="px-4 sm:px-6">
                        {visibleNotices.slice(0, 3).map((notice) => (
                            <div
                                key={notice.id}
                                className="bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/30 dark:to-yellow-800/20 border-l-4 border-yellow-500 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 overflow-hidden mb-4"
                            >
                                <div className="p-5">
                                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="bg-yellow-100 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 text-xs font-semibold px-3 py-1 rounded-full">
                                                    Notice
                                                </span>
                                                <span className="text-sm text-yellow-600 dark:text-yellow-400">
                                                    {new Date(notice.created_at || notice.date).toLocaleDateString()}
                                                </span>
                                            </div>

                                            <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300 mb-1">
                                                {notice.route ? (
                                                    <>
                                                        {notice.route} • {notice.message.split('.')[0]}
                                                    </>
                                                ) : (
                                                    notice.message.split('.')[0]
                                                )}
                                            </h3>

                                            <p className="text-sm text-yellow-700 dark:text-yellow-200 line-clamp-2">
                                                {notice.message}
                                            </p>
                                        </div>

                                        <div className="flex-shrink-0 flex items-start">
                                            <button
                                                onClick={() => handleDismissNotice(notice.id)}
                                                className="text-yellow-500 hover:text-yellow-700 dark:text-yellow-400 dark:hover:text-yellow-200 p-1 hover:bg-yellow-100 dark:hover:bg-yellow-900/50 rounded-full transition-colors"
                                                aria-label="Dismiss notice"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    {notice.route && (
                                        <div className="mt-4 pt-3 border-t border-yellow-200 dark:border-yellow-800 flex items-center justify-between text-xs text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg px-3 py-2">
                                            <span>{notice.route}</span>
                                            <span>Updated {new Date(notice.created_at || notice.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {visibleNotices.length > 3 && (
                            <div className="text-center mt-4">
                                <button
                                    onClick={() => setCurrentView('notice-panel')}
                                    className="text-yellow-700 hover:text-yellow-900 dark:text-yellow-300 dark:hover:text-yellow-100 text-sm font-medium underline hover:no-underline transition-colors"
                                >
                                    View {visibleNotices.length - 3} more update{visibleNotices.length - 3 > 1 ? 's' : ''}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-grow">
                {activeTab === 'home' && (
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        {/* Hero Section */}
                        <div className="text-center mb-12">
                            <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                Welcome to <span className="text-[#99BC85]">TickTicki</span>
                            </h1>
                            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                                Your trusted partner for seamless train, bus, and flight bookings across Bangladesh.
                            </p>
                        </div>

                        {/* Call to Action */}
                        <div className="text-center mb-16">
                            <button
                                onClick={() => user ? setCurrentView('schedule') : setCurrentView('login')}
                                className="bg-[#99BC85] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#7DA572] dark:bg-[#99BC85] dark:hover:bg-[#7DA572] transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                            >
                                {user ? 'Book Tickets Now' : 'Get Started'}
                            </button>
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
                        
                                        </div>
                        
                        {/* Transportation Cards */}
                        <div className="mt-12 grid md:grid-cols-3 gap-8 mb-12">
                            {[
                                { icon: Train, name: 'Train', desc: 'Fast & comfortable intercity travel' },
                                { icon: Bus, name: 'Bus', desc: 'Affordable and frequent routes' },
                                { icon: Plane, name: 'Flight', desc: 'Quick travel for long distances' }
                            ].map((vehicle, i) => (
                                <div
                                    key={i}
                                    className="bg-[#E4EFE7]/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 group cursor-pointer border border-[#99BC85]/20 dark:border-gray-700"
                                    onClick={() => setCurrentView('schedule')}
                                >
                                    <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:bg-[#99BC85]/30 dark:group-hover:bg-[#99BC85]/40">
                                        <vehicle.icon className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                                    </div>
                                    <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">{vehicle.name}</h3>
                                    <p className="text-center text-gray-600 dark:text-gray-300">{vehicle.desc}</p>
                                </div>
                            ))}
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

                        {/* Why Choose Us */}
                        <div className="mt-12 bg-gradient-to-r from-[#E4EFE7] to-[#FAF1E6] dark:from-gray-800 dark:to-gray-700 rounded-2xl p-8 border border-[#99BC85]/20 dark:border-gray-700">
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 text-center">Why Choose TickTicki?</h2>
                            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[
                                    { icon: Clock, title: '24/7 Support', desc: 'Round the clock customer service' },
                                    { icon: CheckCircle, title: 'Instant Confirmation', desc: 'E-tickets confirmed immediately' },
                                    { icon: Shield, title: 'Secure Payment', desc: 'Pay safely with bKash, Nagad, cards' },
                                    { icon: TrendingUp, title: 'Best Prices', desc: 'Always the lowest fares' }
                                ].map((item, i) => (
                                    <div key={i} className="text-center">
                                        <div className="w-12 h-12 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <item.icon className="w-6 h-6 text-[#99BC85] dark:text-[#99BC85]" />
                                        </div>
                                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{item.title}</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>


                    </div>
                )}

                {/* Contact Us Tab */}
                {activeTab === 'contact' && (
                    <div className="max-w-4xl mx-auto px-6 py-12">
                        <div className="flex items-center mb-8">
                            <button
                                onClick={() => setActiveTab('home')}
                                className="flex items-center text-[#99BC85] hover:text-[#7DA572] text-lg"
                            >
                                ← Back to Home
                            </button>
                        </div>

                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">Contact Us</h1>

                        <div className="grid md:grid-cols-2 gap-10">
                            {/* Contact Info */}
                            <div>
                                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Get in Touch</h2>
                                <div className="space-y-6">
                                    <div className="flex items-start space-x-4">
                                        <Mail className="w-6 h-6 text-[#99BC85] mt-1" />
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">Email</p>
                                            <p className="text-gray-600 dark:text-gray-300">b99508681@gmail.com</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <Phone className="w-6 h-6 text-[#99BC85] mt-1" />
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">Phone</p>
                                            <p className="text-gray-600 dark:text-gray-300">+880 17XXXXXXXX</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <MapPinIcon className="w-6 h-6 text-[#99BC85] mt-1" />
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">Address</p>
                                            <p className="text-gray-600 dark:text-gray-300">Dhaka, Bangladesh</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-4">
                                        <Globe className="w-6 h-6 text-[#99BC85] mt-1" />
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">Website</p>
                                            <p className="text-gray-600 dark:text-gray-300">www.tickticki.com</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 flex space-x-4">
                                    <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                        <Facebook className="w-6 h-6" />
                                    </a>
                                    <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                        <Twitter className="w-6 h-6" />
                                    </a>
                                    <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                        <Instagram className="w-6 h-6" />
                                    </a>
                                    <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                        <Linkedin className="w-6 h-6" />
                                    </a>
                                </div>
                            </div>

                            {/* Contact Form */}
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-[#E4EFE7] dark:border-gray-700">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Send Us a Message</h3>
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85]"
                                            placeholder="Your name"
                                            required
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85]"
                                            placeholder="Your email"
                                            required
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                                        <input
                                            type="text"
                                            name="subject"
                                            value={form.subject}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85]"
                                            placeholder="Subject"
                                            required
                                        />
                                    </div>
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
                                        <textarea
                                            name="message"
                                            value={form.message}
                                            onChange={handleChange}
                                            rows="4"
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85]"
                                            placeholder="Your message..."
                                            required
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full bg-[#99BC85] text-white py-3 rounded-lg hover:bg-[#7DA572] transition-colors"
                                    >
                                        Send Message
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* FAQ Tab */}
                {activeTab === 'faq' && (
                    <div className="max-w-4xl mx-auto px-6 py-12">
                        <div className="flex items-center mb-8">
                            <button
                                onClick={() => setActiveTab('home')}
                                className="flex items-center text-[#99BC85] hover:text-[#7DA572] text-lg"
                            >
                                ← Back to Home
                            </button>
                        </div>

                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">Frequently Asked Questions</h1>

                        <div className="space-y-6">
                            {[
                                {
                                    q: "How do I book a ticket?",
                                    a: "Go to 'Schedule', select your route and date, then choose seats and proceed to payment."
                                },
                                {
                                    q: "Can I cancel or refund my ticket?",
                                    a: "Yes, you can request a refund from 'My Tickets'. Admin will review and process it."
                                },
                                {
                                    q: "How will I receive my ticket?",
                                    a: "You'll get a PDF ticket via email and can also download it from 'My Tickets'."
                                },
                                {
                                    q: "Is my payment secure?",
                                    a: "Yes, we use secure gateways like bKash, Nagad, and encrypted card payments."
                                },
                                {
                                    q: "What if my train is delayed?",
                                    a: "Check 'Notices' for updates. You'll also receive SMS/email alerts."
                                }
                            ].map((item, i) => (
                                <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border border-[#E4EFE7] dark:border-gray-700">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{item.q}</h3>
                                    <p className="text-gray-600 dark:text-gray-300">{item.a}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {/* Single Footer */}
            <footer className="bg-gray-100 dark:bg-gray-800 py-12 border-t border-gray-200 dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-8">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">TickTicki</h3>
                            <p className="text-gray-600 dark:text-gray-300 mb-4">
                                Your trusted partner for seamless travel bookings across Bangladesh.
                            </p>
                            <div className="flex space-x-4">
                                <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                    <Facebook className="w-5 h-5" />
                                </a>
                                <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                    <Twitter className="w-5 h-5" />
                                </a>
                                <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                    <Instagram className="w-5 h-5" />
                                </a>
                                <a href="#" className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">
                                    <Linkedin className="w-5 h-5" />
                                </a>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Links</h3>
                            <ul className="space-y-2">
                                <li><button onClick={() => setActiveTab('home')} className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">Home</button></li>
                                <li><button onClick={() => user ? setCurrentView('schedule') : setCurrentView('login')} className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">Book Ticket</button></li>
                                <li><button onClick={() => setActiveTab('contact')} className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">Contact Us</button></li>
                                <li><button onClick={() => setActiveTab('faq')} className="text-gray-600 dark:text-gray-300 hover:text-[#99BC85]">FAQ</button></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Support</h3>
                            <ul className="space-y-2">
                                <li className="text-gray-600 dark:text-gray-300">Help Center</li>
                                <li className="text-gray-600 dark:text-gray-300">Refund Policy</li>
                                <li className="text-gray-600 dark:text-gray-300">Terms of Service</li>
                                <li className="text-gray-600 dark:text-gray-300">Privacy Policy</li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Contact</h3>
                            <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                                <li className="flex items-center"><Mail className="w-4 h-4 mr-2" /> b99508681@gmail.com</li>
                                <li className="flex items-center"><Phone className="w-4 h-4 mr-2" /> +880 17XXXXXXXX</li>
                                <li className="flex items-center"><MapPinIcon className="w-4 h-4 mr-2" /> Dhaka, Bangladesh</li>
                            </ul>
                        </div>
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 text-center text-gray-600 dark:text-gray-300">
                        <p>&copy; 2025 TickTicki. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;