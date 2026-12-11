import React, { useState } from 'react';
import { Calendar, CreditCard, Phone, Mail, User, Loader2, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import DarkModeToggle from './DarkModeToggle';

const backendUrl = process.env.REACT_APP_BACKEND_URL;

const SignUpForm = ({ setCurrentView, setUser }) => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', dob: '', nid: '', contact_number: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [validation, setValidation] = useState({
        phone: { isValid: false, message: '', isTouched: false },
        nid: { isValid: false, message: '', isTouched: false }
    });

    // Bangladesh phone number validation
    const validateBangladeshPhoneNumber = (phoneNumber) => {
        if (!phoneNumber) {
            return { isValid: false, message: 'Phone number is required' };
        }

        // Remove all non-digit characters except +
        let cleaned = phoneNumber.replace(/[^\d+]/g, '');
        
        // Handle international format
        if (cleaned.startsWith('+880')) {
            cleaned = cleaned.substring(4); // Remove +880
        } else if (cleaned.startsWith('880')) {
            cleaned = cleaned.substring(3); // Remove 880
        }
        
        // Remove leading 0 if present
        if (cleaned.startsWith('0')) {
            cleaned = cleaned.substring(1);
        }
        
        // Validate length and format
        if (cleaned.length !== 10) {
            return { isValid: false, message: 'Phone number must be 11 digits (including leading 0)' };
        }
        
        // Check if it starts with valid Bangladesh mobile prefixes
        const validPrefixes = [
            '11', '13', '14', '15', '16', '17', '18', '19', // Mobile operators
            '21', '22', '23', '24', '25', '26', '27', '28', '29', // Dhaka
            '31', '32', '33', '34', '35', '36', '37', '38', '39', // Chittagong
            '41', '42', '43', '44', '45', '46', '47', '48', '49', // Sylhet
            '51', '52', '53', '54', '55', '56', '57', '58', '59', // Khulna
            '61', '62', '63', '64', '65', '66', '67', '68', '69', // Barisal
            '71', '72', '73', '74', '75', '76', '77', '78', '79', // Rajshahi
            '81', '82', '83', '84', '85', '86', '87', '88', '89'  // Rangpur
        ];
        
        const prefix = cleaned.substring(0, 2);
        if (!validPrefixes.includes(prefix)) {
            return { isValid: false, message: 'Invalid phone number prefix for Bangladesh' };
        }
        
        return { isValid: true, message: 'Valid Bangladesh phone number' };
    };

    // Bangladesh NID validation
    const validateBangladeshNID = (nid) => {
        if (!nid) {
            return { isValid: false, message: 'NID number is required' };
        }
        
        // Remove all non-digit characters
        const cleaned = nid.replace(/\D/g, '');
        
        // Check length
        if (cleaned.length === 10) {
            // Old format NID (10 digits) - basic validation
            return { isValid: true, message: 'Valid 10-digit NID number' };
        } else if (cleaned.length === 17) {
            // New smart NID format (17 digits)
            const year = parseInt(cleaned.substring(0, 4));
            const month = parseInt(cleaned.substring(4, 6));
            const day = parseInt(cleaned.substring(6, 8));
            
            // Basic date validation
            if (year < 1900 || year > new Date().getFullYear()) {
                return { isValid: false, message: 'Invalid year in NID number' };
            }
            
            if (month < 1 || month > 12) {
                return { isValid: false, message: 'Invalid month in NID number' };
            }
            
            if (day < 1 || day > 31) {
                return { isValid: false, message: 'Invalid day in NID number' };
            }
            
            return { isValid: true, message: 'Valid 17-digit smart NID number' };
        } else {
            return { isValid: false, message: 'NID number must be either 10 digits (old format) or 17 digits (smart NID)' };
        }
    };

    // Format phone number for display
    const formatPhoneNumber = (phoneNumber) => {
        if (!phoneNumber) return '';
        
        let cleaned = phoneNumber.replace(/[^\d+]/g, '');
        
        // Handle international format
        if (cleaned.startsWith('+880')) {
            cleaned = cleaned.substring(4);
        } else if (cleaned.startsWith('880')) {
            cleaned = cleaned.substring(3);
        }
        
        // Remove leading 0 if present
        if (cleaned.startsWith('0')) {
            cleaned = cleaned.substring(1);
        }
        
        if (cleaned.length === 10) {
            return `0${cleaned}`;
        }
        
        return phoneNumber;
    };

    // Format NID number for display
    const formatNIDNumber = (nid) => {
        if (!nid) return '';
        
        const cleaned = nid.replace(/\D/g, '');
        return cleaned;
    };

    const handlePhoneChange = (e) => {
        const value = e.target.value;
        const formatted = formatPhoneNumber(value);
        const validation = validateBangladeshPhoneNumber(value);
        
        setFormData({ ...formData, contact_number: formatted });
        setValidation(prev => ({
            ...prev,
            phone: {
                isValid: validation.isValid,
                message: validation.message,
                isTouched: true
            }
        }));
    };

    const handleNIDChange = (e) => {
        const value = e.target.value;
        const formatted = formatNIDNumber(value);
        const validation = validateBangladeshNID(value);
        
        setFormData({ ...formData, nid: formatted });
        setValidation(prev => ({
            ...prev,
            nid: {
                isValid: validation.isValid,
                message: validation.message,
                isTouched: true
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Final validation before submission
        const phoneValidation = validateBangladeshPhoneNumber(formData.contact_number);
        const nidValidation = validateBangladeshNID(formData.nid);

        if (!phoneValidation.isValid) {
            setError(phoneValidation.message);
            setIsLoading(false);
            return;
        }

        if (!nidValidation.isValid) {
            setError(nidValidation.message);
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(`${backendUrl}/api/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    dob: formData.dob,
                    nid: formData.nid,
                    contact_number: formData.contact_number
                })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('accessToken', data.data.accessToken);
                localStorage.setItem('refreshToken', data.data.refreshToken);
                // Set user data in app state
                setUser({
                    ...data.data.user,
                    role: 'user'
                });
                
                setCurrentView('home');
            } else {
                setError(data.message || 'Signup failed. Please try again.');
            }
        } catch (err) {
            console.error('Signup error:', err);
            setError('Network error. Please check your connection and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            {/* Dark Mode Toggle - Fixed Position */}
            <div className="fixed top-4 right-4 z-10">
                <DarkModeToggle />
            </div>

            <div className="max-w-md w-full space-y-8">
                <div className="bg-[#FDFAF6] dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-[#E4EFE7] dark:border-gray-700">
                    <div className="text-center mb-6">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Create Account</h2>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">Join TickTicki today</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg text-red-700 dark:text-red-300 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="text"
                                    required
                                    disabled={isLoading}
                                    className="w-full pl-10 pr-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="email"
                                    required
                                    disabled={isLoading}
                                    className="w-full pl-10 pr-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date of Birth</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="date"
                                    required
                                    disabled={isLoading}
                                    className="w-full pl-10 pr-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    value={formData.dob}
                                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">NID Number</label>
                            <div className="relative">
                                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="text"
                                    required
                                    disabled={isLoading}
                                    className={`w-full pl-10 pr-10 py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                                        validation.nid.isTouched 
                                            ? validation.nid.isValid 
                                                ? 'border-green-500 dark:border-green-500' 
                                                : 'border-red-500 dark:border-red-500'
                                            : 'border-[#E4EFE7] dark:border-gray-600'
                                    }`}
                                    placeholder="Enter your NID number (10 or 17 digits)"
                                    value={formData.nid}
                                    onChange={handleNIDChange}
                                />
                                {validation.nid.isTouched && (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                        {validation.nid.isValid ? (
                                            <CheckCircle className="w-5 h-5 text-green-500" />
                                        ) : (
                                            <XCircle className="w-5 h-5 text-red-500" />
                                        )}
                                    </div>
                                )}
                            </div>
                            {validation.nid.isTouched && (
                                <p className={`text-xs mt-1 ${
                                    validation.nid.isValid 
                                        ? 'text-green-600 dark:text-green-400' 
                                        : 'text-red-600 dark:text-red-400'
                                }`}>
                                    {validation.nid.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contact Number</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                                <input
                                    type="tel"
                                    required
                                    disabled={isLoading}
                                    className={`w-full pl-10 pr-10 py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                                        validation.phone.isTouched 
                                            ? validation.phone.isValid 
                                                ? 'border-green-500 dark:border-green-500' 
                                                : 'border-red-500 dark:border-red-500'
                                            : 'border-[#E4EFE7] dark:border-gray-600'
                                    }`}
                                    placeholder="Enter your contact number (e.g., 01712345678)"
                                    value={formData.contact_number}
                                    onChange={handlePhoneChange}
                                />
                                {validation.phone.isTouched && (
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                        {validation.phone.isValid ? (
                                            <CheckCircle className="w-5 h-5 text-green-500" />
                                        ) : (
                                            <XCircle className="w-5 h-5 text-red-500" />
                                        )}
                                    </div>
                                )}
                            </div>
                            {validation.phone.isTouched && (
                                <p className={`text-xs mt-1 ${
                                    validation.phone.isValid 
                                        ? 'text-green-600 dark:text-green-400' 
                                        : 'text-red-600 dark:text-red-400'
                                }`}>
                                    {validation.phone.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    disabled={isLoading}
                                    className="w-full pl-4 pr-12 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    placeholder="Create a password (min 6 characters)"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                                <button
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading || !validation.phone.isValid || !validation.nid.isValid}
                            className="w-full bg-[#99BC85] text-white py-3 rounded-lg font-semibold hover:bg-[#87a673] dark:hover:bg-[#87a673] transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mt-6"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    Creating Account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600 dark:text-gray-300">
                            Already have an account?{' '}
                            <button 
                                onClick={() => setCurrentView('login')} 
                                disabled={isLoading}
                                className="text-[#99BC85] hover:text-[#87a673] dark:text-[#99BC85] dark:hover:text-[#87a673] font-medium transition-colors disabled:opacity-50"
                            >
                                Sign in
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUpForm;