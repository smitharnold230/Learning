import { useState, useEffect } from 'react';
import { healthLogAPI, healthWarningsAPI } from '../services/api';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area,
    ReferenceArea,
    ReferenceLine
} from 'recharts';
import {
    Heart,
    Activity,
    Thermometer,
    TrendingUp,
    Calendar,
    Loader,
    AlertCircle,
    BarChart3
} from 'lucide-react';

const HealthTrends = () => {
    const [vitalsData, setVitalsData] = useState([]);
    const [symptomsData, setSymptomsData] = useState([]);
    const [warnings, setWarnings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [timeRange, setTimeRange] = useState(30);

    useEffect(() => {
        fetchTrends();
        fetchWarnings();
    }, [timeRange]);

    const fetchWarnings = async () => {
        try {
            const response = await healthWarningsAPI.getWarningHistory(100);
            setWarnings(response.data.warnings || []);
        } catch (error) {
            console.error('Failed to fetch warning history:', error);
        }
    };

    const fetchTrends = async () => {
        try {
            setLoading(true);
            const response = await healthLogAPI.getTrends(timeRange);

            // Format data for charts
            const formattedVitals = response.data.vitals.map(item => ({
                date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                systolic: item.avg_systolic ? Math.round(parseFloat(item.avg_systolic)) : null,
                diastolic: item.avg_diastolic ? Math.round(parseFloat(item.avg_diastolic)) : null,
                heartRate: item.avg_heart_rate ? Math.round(parseFloat(item.avg_heart_rate)) : null,
                temperature: item.avg_temperature ? parseFloat(item.avg_temperature).toFixed(1) : null
            }));

            const formattedSymptoms = response.data.symptoms.map(item => ({
                date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                intensity: item.avg_intensity ? parseFloat(item.avg_intensity).toFixed(1) : 0,
                count: parseInt(item.symptom_count)
            }));

            setVitalsData(formattedVitals);
            setSymptomsData(formattedSymptoms);
        } catch (err) {
            setError('Failed to load trends data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="glass-card p-4 border border-white/20">
                    <p className="text-white font-medium mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} style={{ color: entry.color }} className="text-sm">
                            {entry.name}: {entry.value}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                        <TrendingUp className="text-indigo-400" />
                        Health Trends
                    </h1>
                    <p className="text-slate-400 mt-1">Visualize your health data over time</p>
                </div>

                {/* Time Range Selector */}
                <div className="flex items-center gap-2">
                    <Calendar size={20} className="text-slate-400" />
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(parseInt(e.target.value))}
                        className="input-field py-2 px-4 w-auto"
                    >
                        <option value={7}>Last 7 days</option>
                        <option value={14}>Last 14 days</option>
                        <option value={30}>Last 30 days</option>
                        <option value={90}>Last 90 days</option>
                    </select>
                </div>
            </div>

            {error && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            {vitalsData.length === 0 && symptomsData.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <BarChart3 size={64} className="mx-auto text-slate-600 mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No data yet</h3>
                    <p className="text-slate-400">Start logging your vitals and symptoms to see trends</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Blood Pressure Chart */}
                    {vitalsData.some(d => d.systolic || d.diastolic) && (
                        <div className="glass-card p-6 animate-fade-in">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                                    <Heart size={24} className="text-red-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Blood Pressure</h2>
                                    <p className="text-sm text-slate-400">Systolic / Diastolic (mmHg)</p>
                                </div>
                            </div>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={vitalsData}>
                                        <defs>
                                            <linearGradient id="systolicGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="diastolicGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                                        <YAxis stroke="#94a3b8" fontSize={12} domain={['dataMin - 10', 'dataMax + 10']} />
                                        {/* Normal BP Range Indicators */}
                                        <ReferenceArea y1={120} y2={129} fill="#10b981" fillOpacity={0.1} label={{ value: 'Normal', fill: '#10b981', fontSize: 10 }} />
                                        <ReferenceArea y1={130} y2={139} fill="#f59e0b" fillOpacity={0.1} label={{ value: 'Elevated', fill: '#f59e0b', fontSize: 10 }} />
                                        <ReferenceArea y1={140} y2={180} fill="#ef4444" fillOpacity={0.1} label={{ value: 'High', fill: '#ef4444', fontSize: 10 }} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />
                                        <Area
                                            type="monotone"
                                            dataKey="systolic"
                                            name="Systolic"
                                            stroke="#ef4444"
                                            strokeWidth={2}
                                            fill="url(#systolicGradient)"
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="diastolic"
                                            name="Diastolic"
                                            stroke="#f97316"
                                            strokeWidth={2}
                                            fill="url(#diastolicGradient)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Heart Rate Chart */}
                    {vitalsData.some(d => d.heartRate) && (
                        <div className="glass-card p-6 animate-fade-in delay-100">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
                                    <Activity size={24} className="text-pink-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Heart Rate</h2>
                                    <p className="text-sm text-slate-400">Beats per minute (bpm)</p>
                                </div>
                            </div>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={vitalsData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                                        <YAxis stroke="#94a3b8" fontSize={12} domain={['dataMin - 5', 'dataMax + 5']} />
                                        {/* Normal HR Range */}
                                        <ReferenceArea y1={60} y2={100} fill="#10b981" fillOpacity={0.1} label={{ value: 'Normal', fill: '#10b981', fontSize: 10 }} />
                                        <ReferenceLine y={100} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Elevated', fill: '#f59e0b', fontSize: 10 }} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="heartRate"
                                            name="Heart Rate"
                                            stroke="#ec4899"
                                            strokeWidth={3}
                                            dot={{ fill: '#ec4899', strokeWidth: 2, r: 4 }}
                                            activeDot={{ r: 6, fill: '#ec4899' }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Temperature Chart */}
                    {vitalsData.some(d => d.temperature) && (
                        <div className="glass-card p-6 animate-fade-in delay-200">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                                    <Thermometer size={24} className="text-orange-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Body Temperature</h2>
                                    <p className="text-sm text-slate-400">Degrees Fahrenheit (°F)</p>
                                </div>
                            </div>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={vitalsData}>
                                        <defs>
                                            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                                        <YAxis stroke="#94a3b8" fontSize={12} domain={[96, 102]} />
                                        {/* Fever Threshold */}
                                        <ReferenceLine y={100.4} stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" label={{ value: 'Fever Threshold', fill: '#ef4444', fontSize: 10, position: 'insideTopRight' }} />
                                        <ReferenceArea y1={96} y2={100.3} fill="#10b981" fillOpacity={0.05} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />
                                        <Area
                                            type="monotone"
                                            dataKey="temperature"
                                            name="Temperature"
                                            stroke="#f97316"
                                            strokeWidth={2}
                                            fill="url(#tempGradient)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Symptoms Chart */}
                    {symptomsData.length > 0 && (
                        <div className="glass-card p-6 animate-fade-in delay-300">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                    <TrendingUp size={24} className="text-purple-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Symptom Intensity</h2>
                                    <p className="text-sm text-slate-400">Average daily intensity (1-10)</p>
                                </div>
                            </div>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={symptomsData}>
                                        <defs>
                                            <linearGradient id="symptomGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                                        <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 10]} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />
                                        <Area
                                            type="monotone"
                                            dataKey="intensity"
                                            name="Avg Intensity"
                                            stroke="#a855f7"
                                            strokeWidth={2}
                                            fill="url(#symptomGradient)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HealthTrends;
