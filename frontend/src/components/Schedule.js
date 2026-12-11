import React, { useState } from 'react';
import { apiCall } from '../utils/api';
import { MapPin, Train, ArrowRight, Ticket, Users, Clock } from 'lucide-react';



const Schedule = ({ setCurrentView, setSelectedScheduleId }) => {
    const [searchData, setSearchData] = useState({
        from: '', to: '', date: '', vehicleType: 'train'
    });

    const bangladeshCities = [
        'Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barisal', 'Rangpur',
        'Mymensingh', 'Comilla', 'Bogura', 'Jessore', 'Dinajpur', 'Pabna', 'Narayanganj', 'Cox\'s Bazar'
    ];

    const [searchResults, setSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeSearch, setActiveSearch] = useState(null);

    // Helper to format time to AM/PM
    const formatTimeAMPM = (timeString) => {
        if (!timeString || !timeString.includes(':')) {
            return null;
        }
        const [hour, minute] = timeString.split(':');
        if (isNaN(parseInt(hour)) || isNaN(parseInt(minute))) return null;

        let h = parseInt(hour, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12;
        h = h ? h : 12; // The hour '0' should be '12'
        return `${h}:${minute} ${ampm}`;
    };

    // Helper to format date string
    const formatDate = (dateString) => {
        if (!dateString) return null;
        const date = new Date(`${dateString}T00:00:00Z`); // Use UTC to prevent timezone issues
        if (isNaN(date.getTime())) return null;
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    const handleSearch = async () => {
        setError('');
        setSearchResults([]);
        setIsLoading(true);
        
        try {
            const searchParams = {
                from: searchData.from,
                to: searchData.to,
                date: searchData.date,
                vehicle: searchData.vehicleType
            };
            
            setActiveSearch(searchParams);
            const queryParams = new URLSearchParams(searchParams).toString();
            const data = await apiCall(`/api/tickets/search?${queryParams}`);
            setSearchResults(data);
            setError('');
        } catch (err) {
            setError('No tickets found or server error.');
            setSearchResults([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBooking = (scheduleId) => {
        if (setSelectedScheduleId) {
            setSelectedScheduleId(scheduleId);
        }
        setCurrentView('booking');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Travel Schedule</h2>
                    <p className="text-gray-600 dark:text-gray-300">Find and book your perfect journey</p>
                </div>

                <div className="bg-[#FDFAF6] dark:bg-gray-800 rounded-2xl shadow-xl border border-[#E4EFE7] dark:border-gray-700 p-8 mb-8">
                    {/* Search form remains the same */}
                    <div className="grid md:grid-cols-4 gap-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">From</label>
                            <select
                                className="w-full px-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors"
                                value={searchData.from}
                                onChange={(e) => setSearchData({ ...searchData, from: e.target.value })}
                            >
                                <option value="">Select departure city</option>
                                {bangladeshCities.map(city => (
                                    <option key={city} value={city}>{city}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">To</label>
                            <select
                                className="w-full px-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors"
                                value={searchData.to}
                                onChange={(e) => setSearchData({ ...searchData, to: e.target.value })}
                            >
                                <option value="">Select destination city</option>
                                {bangladeshCities.map(city => (
                                    <option key={city} value={city}>{city}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date</label>
                            <input
                                type="date"
                                className="w-full px-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors"
                                value={searchData.date}
                                onChange={(e) => setSearchData({ ...searchData, date: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Vehicle Type</label>
                            <select
                                className="w-full px-4 py-3 border border-[#E4EFE7] dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85] focus:border-[#99BC85] dark:focus:ring-[#99BC85] dark:focus:border-[#99BC85] transition-colors"
                                value={searchData.vehicleType}
                                onChange={(e) => setSearchData({ ...searchData, vehicleType: e.target.value })}
                            >
                                <option value="train">Train</option>
                                <option value="bus">Bus</option>
                                <option value="plane">Plane</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-center">
                        <button
                            onClick={handleSearch}
                            disabled={isLoading || !searchData.from || !searchData.to || !searchData.date}
                            className={`px-8 py-3 rounded-lg font-semibold transition-colors shadow-sm ${
                                isLoading || !searchData.from || !searchData.to || !searchData.date
                                    ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                                    : 'bg-[#99BC85] text-white hover:bg-[#87a673] dark:hover:bg-[#87a673]'
                            }`}
                        >
                            {isLoading ? 'Searching...' : 'Search Tickets'}
                        </button>
                    </div>
                    {error && <div className="mt-4 text-red-500 text-center">{error}</div>}
                </div>

                {searchResults.length > 0 && (
                    <div className="space-y-4">
                        {searchResults.map(route => {
                            // This logic now correctly uses `activeSearch` for the fallback date.
                            const tripDate = formatDate(route.date || (activeSearch && activeSearch.date));
                            const departureTime = formatTimeAMPM(route.departure);
                            const arrivalTime = formatTimeAMPM(route.arrival);

                            return (
                                <div key={`${route.id}-${route.class_id || route.id}`} className="bg-[#FDFAF6] dark:bg-gray-800 rounded-xl shadow-md border border-[#E4EFE7] dark:border-gray-700 p-6">
                                    <div className="flex justify-between items-center">
                                        <div className="flex grow items-center space-x-4 md:space-x-6">
                                            <div className="text-center w-28">
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                    {departureTime || 'N/A'}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                                    {tripDate ? `${tripDate} • ${route.from || (activeSearch && activeSearch.from)}` : (route.from || (activeSearch && activeSearch.from))}
                                                </div>
                                            </div>
                                            <div className="flex items-center text-gray-400 dark:text-gray-500">
                                                <ArrowRight className="w-5 h-5" />
                                            </div>
                                            <div className="text-center w-28">
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                    {arrivalTime || 'N/A'}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                                    {tripDate ? `${tripDate} • ${route.to || (activeSearch && activeSearch.to)}` : (route.to || (activeSearch && activeSearch.to))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right pl-4">
                                            <div className="text-xl font-bold text-[#99BC85]">৳{route.price}</div>
                                            <button
                                                onClick={() => handleBooking(route.id)}
                                                className="mt-2 bg-[#99BC85] text-white px-6 py-2 rounded-lg hover:bg-[#87a673] dark:hover:bg-[#87a673] transition-colors shadow-sm"
                                            >
                                                Book Now
                                            </button>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-4">
                                        <div className="flex items-center gap-1.5">
                                            <Ticket className="w-4 h-4 text-[#99BC85]" />
                                            <span className="font-medium text-gray-700 dark:text-gray-300">
                                                {route.name || route.class || route.vehicle_name || (activeSearch && `${activeSearch.vehicleType} Service`)}
                                            </span>
                                        </div>
                                        {route.seats_left !== undefined && (
                                            <div className="flex items-center gap-1.5">
                                                <Users className="w-4 h-4 text-[#99BC85]" />
                                                <span>{route.seats_left} seats available</span>
                                            </div>
                                        )}
                                        {route.duration && (
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-4 h-4 text-[#99BC85]" />
                                                <span>{route.duration}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Schedule;