import React, { useEffect, useState } from 'react';
import { Train, Bus, Plane, Clock, CheckCircle } from 'lucide-react';

const LoadingPage = ({
    isDark = false,
    loadingText = "Processing your request...",
    onComplete = () => { },
    duration = 3000,
    transportType = 'train' // 'train', 'bus', 'plane'
}) => {
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState(0);

    const transportIcons = {
        train: Train,
        bus: Bus,
        plane: Plane
    };

    const TransportIcon = transportIcons[transportType];

    const loadingSteps = [
        "Searching available tickets...",
        "Checking seat availability...",
        "Verifying route information...",
        "Preparing your booking..."
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(onComplete, 500);
                    return 100;
                }
                return prev + (100 / (duration / 100));
            });
        }, 100);

        const stepInterval = setInterval(() => {
            setCurrentStep(prev => (prev + 1) % loadingSteps.length);
        }, duration / 4);

        return () => {
            clearInterval(interval);
            clearInterval(stepInterval);
        };
    }, [duration, onComplete]);

    return (
        <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FDFAF6] to-[#FAF1E6] dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 ${isDark ? 'dark' : ''}`}>
            <div className="relative w-full max-w-md mx-auto px-6">
                {/* Main Loading Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 border border-[#99BC85]/20 dark:border-gray-700 transition-all duration-300">

                    {/* Transport Icon */}
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 bg-[#99BC85]/20 dark:bg-[#99BC85]/30 rounded-full flex items-center justify-center animate-pulse">
                            <TransportIcon className="w-8 h-8 text-[#99BC85] dark:text-[#99BC85]" />
                        </div>
                    </div>

                    {/* Ticket Animation Container */}
                    <div className="relative h-32 mb-8 overflow-hidden">
                        {/* Ticket Base */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#E4EFE7] to-[#99BC85] dark:from-gray-700 dark:to-gray-600 rounded-lg shadow-lg transform transition-all duration-1000">
                            {/* Ticket Content */}
                            <div className="p-4 text-white">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="text-sm font-semibold">TICKET</div>
                                    <div className="text-xs">#{Math.floor(Math.random() * 10000)}</div>
                                </div>
                                <div className="text-xs opacity-80">
                                    <div className="flex justify-between mb-1">
                                        <span>FROM</span>
                                        <span>TO</span>
                                    </div>
                                    <div className="flex justify-between font-bold">
                                        <span>DHAKA</span>
                                        <span>CHITTAGONG</span>
                                    </div>
                                </div>
                            </div>

                            {/* Perforated Edge */}
                            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white dark:bg-gray-800 transform -translate-x-0.5">
                                <div className="absolute top-0 bottom-0 w-full bg-white dark:bg-gray-800 opacity-50"
                                    style={{
                                        backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, currentColor 3px, currentColor 6px)',
                                        backgroundSize: '1px 6px'
                                    }}
                                />
                            </div>
                        </div>

                        {/* Torn Ticket Animation */}
                        <div
                            className="absolute inset-0 bg-gradient-to-r from-[#E4EFE7] to-[#99BC85] dark:from-gray-700 dark:to-gray-600 rounded-lg shadow-lg transform transition-all duration-2000 ease-out"
                            style={{
                                clipPath: `polygon(0 0, ${50 + (progress * 0.5)}% 0, ${50 - (progress * 0.5)}% 100%, 0 100%)`,
                                transform: `translateX(-${progress * 0.3}px) rotate(-${progress * 0.2}deg)`
                            }}
                        >
                            {/* Left Side Ticket Content */}
                            <div className="p-4 text-white">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="text-sm font-semibold">TICKET</div>
                                    <div className="text-xs">#{Math.floor(Math.random() * 10000)}</div>
                                </div>
                                <div className="text-xs opacity-80">
                                    <div className="flex justify-between mb-1">
                                        <span>FROM</span>
                                        <span>TO</span>
                                    </div>
                                    <div className="flex justify-between font-bold">
                                        <span>DHAKA</span>
                                        <span>CHIT...</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side Torn Ticket */}
                        <div
                            className="absolute inset-0 bg-gradient-to-r from-[#E4EFE7] to-[#99BC85] dark:from-gray-700 dark:to-gray-600 rounded-lg shadow-lg transform transition-all duration-2000 ease-out"
                            style={{
                                clipPath: `polygon(${50 + (progress * 0.5)}% 0, 100% 0, 100% 100%, ${50 - (progress * 0.5)}% 100%)`,
                                transform: `translateX(${progress * 0.3}px) rotate(${progress * 0.2}deg)`
                            }}
                        >
                            {/* Right Side Ticket Content */}
                            <div className="p-4 text-white">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="text-sm font-semibold invisible">TICKET</div>
                                    <div className="text-xs">STUB</div>
                                </div>
                                <div className="text-xs opacity-80">
                                    <div className="text-right">
                                        <div className="font-bold">VALID</div>
                                        <div className="text-xs">KEEP THIS</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-[#99BC85] to-[#7DA572] dark:from-[#99BC85] dark:to-[#7DA572] rounded-full transition-all duration-300 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span>0%</span>
                            <span className="font-medium">{Math.round(progress)}%</span>
                            <span>100%</span>
                        </div>
                    </div>

                    {/* Loading Text */}
                    <div className="text-center">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 transition-colors duration-300">
                            {loadingText}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 text-sm transition-colors duration-300">
                            {loadingSteps[currentStep]}
                        </p>
                    </div>

                    {/* Status Icons */}
                    <div className="flex justify-center space-x-4 mt-6">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${progress > 25 ? 'bg-[#99BC85] text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                            <Clock className="w-4 h-4" />
                        </div>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${progress > 50 ? 'bg-[#99BC85] text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                            <TransportIcon className="w-4 h-4" />
                        </div>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${progress > 75 ? 'bg-[#99BC85] text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                            <CheckCircle className="w-4 h-4" />
                        </div>
                    </div>
                </div>

                {/* Floating Particles */}
                {[...Array(6)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute w-2 h-2 bg-[#99BC85]/30 dark:bg-[#99BC85]/40 rounded-full animate-bounce"
                        style={{
                            left: `${20 + i * 15}%`,
                            top: `${30 + Math.sin(i) * 20}%`,
                            animationDelay: `${i * 0.2}s`,
                            animationDuration: '2s'
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default LoadingPage;