import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, TrendingUp, Heart, Thermometer, Activity } from 'lucide-react';
import { healthWarningsAPI } from '../services/api';

const HealthAlertsWidget = () => {
    const [warnings, setWarnings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWarnings();
    }, []);

    const fetchWarnings = async () => {
        try {
            const response = await healthWarningsAPI.getActiveWarnings();
            setWarnings(response.data.warnings || []);
        } catch (error) {
            console.error('Failed to fetch health warnings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDismiss = async (id) => {
        try {
            await healthWarningsAPI.acknowledgeWarning(id);
            setWarnings(prev => prev.filter(w => w.id !== id));
        } catch (error) {
            console.error('Failed to acknowledge warning:', error);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'bp_rising':
            case 'bp_low':
                return <TrendingUp className="w-5 h-5" />;
            case 'hr_elevated':
                return <Heart className="w-5 h-5" />;
            case 'temp_fever':
                return <Thermometer className="w-5 h-5" />;
            default:
                return <Activity className="w-5 h-5" />;
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'high':
                return 'bg-red-50 border-red-200 text-red-800';
            case 'medium':
                return 'bg-orange-50 border-orange-200 text-orange-800';
            case 'low':
                return 'bg-yellow-50 border-yellow-200 text-yellow-800';
            default:
                return 'bg-gray-50 border-gray-200 text-gray-800';
        }
    };

    const getSeverityBadge = (severity) => {
        const badges = {
            high: '🔴',
            medium: '🟠',
            low: '🟡',
        };
        return badges[severity] || '⚪';
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    <h3 className="text-lg font-semibold text-gray-800">Health Alerts</h3>
                </div>
                <p className="text-sm text-gray-500">Loading...</p>
            </div>
        );
    }

    if (warnings.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-green-500" />
                    <h3 className="text-lg font-semibold text-gray-800">Health Alerts</h3>
                </div>
                <p className="text-sm text-gray-600">✅ No health alerts. Keep up the good work!</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    <h3 className="text-lg font-semibold text-gray-800">Health Alerts</h3>
                </div>
                <span className="text-xs font-medium px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
                    {warnings.length} Active
                </span>
            </div>

            <div className="space-y-3">
                {warnings.map((warning) => (
                    <div
                        key={warning.id}
                        className={`p-4 rounded-lg border-2 ${getSeverityColor(warning.severity)} relative`}
                    >
                        <button
                            onClick={() => handleDismiss(warning.id)}
                            className="absolute top-2 right-2 p-1 hover:bg-white/50 rounded-full transition"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-start gap-3 pr-6">
                            <div className="mt-0.5">
                                {getIcon(warning.warning_type)}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">{getSeverityBadge(warning.severity)}</span>
                                    <span className="text-xs font-semibold uppercase tracking-wide">
                                        {warning.severity} Priority
                                    </span>
                                </div>
                                <p className="text-sm leading-relaxed">
                                    {warning.message}
                                </p>
                                <p className="text-xs opacity-60 mt-2">
                                    Detected: {new Date(warning.detected_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default HealthAlertsWidget;
