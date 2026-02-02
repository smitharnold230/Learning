import React from 'react';
import { Heart, Activity, Pill, Stethoscope } from 'lucide-react';

const LoadingScreen = () => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-50 dark:bg-slate-900 transition-colors">
            {/* Background Decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl animate-pulse delay-700" />
            </div>

            <div className="relative flex flex-col items-center">
                {/* Central Heartbeat Animation */}
                <div className="relative mb-8">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30 animate-bounce-subtle">
                        <Heart size={48} className="text-white animate-pulse-fast fill-white/20" />
                    </div>
                    {/* Floating Orbiting Icons */}
                    <div className="absolute inset-0 animate-spin-slow">
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 p-2 rounded-full shadow-lg border border-slate-100 dark:border-slate-700">
                            <Activity size={20} className="text-emerald-500" />
                        </div>
                    </div>
                    <div className="absolute inset-0 animate-spin-reverse-slow">
                        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 p-2 rounded-full shadow-lg border border-slate-100 dark:border-slate-700">
                            <Pill size={20} className="text-teal-500" />
                        </div>
                    </div>
                    <div className="absolute inset-0 animate-spin-slow delay-150">
                        <div className="absolute top-1/2 -right-8 -translate-y-1/2 bg-white dark:bg-slate-800 p-2 rounded-full shadow-lg border border-slate-100 dark:border-slate-700">
                            <Stethoscope size={20} className="text-blue-500" />
                        </div>
                    </div>
                </div>

                {/* Loading Text */}
                <div className="flex flex-col items-center gap-2">
                    <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                        Loading...
                    </h2>
                    <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce delay-0" />
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce delay-100" />
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce delay-200" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoadingScreen;
