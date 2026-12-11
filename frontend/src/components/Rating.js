import React, { useState } from 'react';
import { Star, ArrowLeft, CheckCircle } from 'lucide-react';

const Rating = ({ ticket, setCurrentView }) => {
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        // Simulate submission
        console.log('Rating submitted:', { rating, review, ticketId: ticket.id });
        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-yellow-100 py-12 flex items-center justify-center">
                <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
                    <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h2>
                    <p className="text-gray-600 mb-6">Your feedback has been recorded.</p>
                    <button
                        onClick={() => setCurrentView('my-tickets')}
                        className="bg-[#99BC85] text-white px-6 py-2 rounded-lg hover:bg-[#87a673] transition-colors"
                    >
                        Back to Tickets
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#E4EFE7] to-[#FDFAF6] dark:from-gray-900 dark:to-gray-800 py-8">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <button
                    onClick={() => setCurrentView('my-tickets')}
                    className="flex items-center text-gray-600 hover:text-gray-800 mb-6"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to My Tickets
                </button>

                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Rate Your Journey</h2>

                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {ticket.from} → {ticket.to}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300">
                            {ticket.trainName} • {ticket.date}
                        </p>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            Your Rating
                        </label>
                        <div className="flex space-x-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={`w-10 h-10 cursor-pointer transition-colors ${
                                        star <= rating
                                            ? 'text-yellow-500 fill-yellow-500'
                                            : 'text-gray-300 dark:text-gray-600'
                                    }`}
                                    onClick={() => setRating(star)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Review (Optional)
                        </label>
                        <textarea
                            rows="4"
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#99BC85]"
                            placeholder="Tell us about your experience..."
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={rating === 0}
                        className={`w-full py-3 rounded-lg font-semibold ${
                            rating === 0
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-[#99BC85] text-white hover:bg-[#87a673]'
                        }`}
                    >
                        Submit Rating
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Rating;