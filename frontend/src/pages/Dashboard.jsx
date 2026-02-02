import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { medicineAPI, healthLogAPI, appointmentAPI } from '../services/api';
import notificationService from '../services/notificationService';
import { BentoGrid, BentoGridItem } from '../components/ui/BentoGrid';
import GlassCard from '../components/ui/GlassCard';
import GradientText from '../components/ui/GradientText';
import SpotlightButton from '../components/ui/SpotlightButton';
import {
    Clock,
    Pill,
    Heart,
    Thermometer,
    Activity,
    Bell,
    ChevronRight,
    TrendingUp,
    AlertCircle,
    CheckCircle,
    Loader,
    Calendar,
    Search
} from 'lucide-react';
import HealthAlertsWidget from '../components/HealthAlertsWidget';

const Dashboard = () => {
    const { user } = useAuth();
    const [schedule, setSchedule] = useState([]);
    const [healthSummary, setHealthSummary] = useState(null);
    const [upcomingAppointments, setUpcomingAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [scheduleRes, summaryRes, appointmentsRes] = await Promise.all([
                medicineAPI.getTodaySchedule(),
                healthLogAPI.getSummary(),
                appointmentAPI.getUpcoming()
            ]);
            setSchedule(scheduleRes.data);
            setHealthSummary(summaryRes.data);
            setUpcomingAppointments(appointmentsRes.data.slice(0, 3)); // Show only next 3
        } catch (err) {
            setError('Failed to load dashboard data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getCurrentTime = () => {
        const now = new Date();
        return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const formatTime = (time) => {
        const [hours, minutes] = time.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    const upcomingDoses = schedule.filter(s => !s.isPast);
    const pastDoses = schedule.filter(s => s.isPast);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
        );
    }

    const testNotification = () => {
        notificationService.showNotification(
            { id: 'test', name: 'Test Medicine', dosage: '500mg' },
            new Date().toTimeString().slice(0, 5)
        );
    };

    const notificationStatus = 'Notification' in window ? Notification.permission : 'unsupported';

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-8">
            {/* Header */}
            <div className="mb-8 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-baseline gap-2">
                            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                                {getGreeting()},
                            </h1>
                            <GradientText size="text-3xl md:text-4xl">{user?.fullName?.split(' ')[0] || 'there'}!</GradientText>
                        </div>
                        <p className="text-slate-400 mt-1 flex items-center gap-2">
                            <Clock size={16} className="text-emerald-400" />
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                            {' • '}
                            {getCurrentTime()}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div
                            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10"
                        >
                            <Bell size={16} className={notificationStatus === 'granted' ? 'text-emerald-500' : 'text-amber-500'} />
                            <span className={`text-sm font-medium ${notificationStatus === 'granted' ? 'text-emerald-500' : 'text-amber-500'}`}>
                                {notificationStatus === 'granted' ? 'Reminders Active' : 'Enable Reminders'}
                            </span>
                        </div>

                        {notificationStatus === 'granted' && (
                            <SpotlightButton variant="secondary" onClick={testNotification} className="!py-2 !px-4 text-sm">
                                Test
                            </SpotlightButton>
                        )}

                        {notificationStatus !== 'granted' && notificationStatus !== 'denied' && (
                            <SpotlightButton onClick={() => notificationService.requestPermission()} className="!py-2 !px-4 text-sm">
                                Enable
                            </SpotlightButton>
                        )}
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            <BentoGrid>
                {/* Main Schedule - Spans 2 cols */}
                <div className="md:col-span-2 row-span-2">
                    <GlassCard className="h-full p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                    <Bell size={24} className="text-white" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-white">Today's Schedule</h2>
                                    <p className="text-sm text-slate-400">{schedule.length} doses scheduled</p>
                                </div>
                            </div>
                            <Link to="/medications" className="text-emerald-400 hover:text-emerald-300 text-sm font-medium flex items-center gap-1 transition-colors">
                                View All <ChevronRight size={16} />
                            </Link>
                        </div>

                        {schedule.length === 0 ? (
                            <div className="text-center py-12">
                                <Pill size={48} className="mx-auto text-slate-600 mb-4 opacity-50" />
                                <p className="text-slate-400">No medications scheduled for today</p>
                                <Link to="/medications" className="text-emerald-400 hover:text-emerald-300 text-sm mt-3 inline-block font-medium">
                                    Add your first medication →
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {/* Upcoming */}
                                {upcomingDoses.length > 0 && (
                                    <>
                                        <h3 className="text-xs uppercase tracking-wider text-emerald-500/80 font-semibold mb-2 ml-1">Upcoming</h3>
                                        {upcomingDoses.map((dose, idx) => (
                                            <div
                                                key={`${dose.medicineId}-${dose.time}-${idx}`}
                                                className={`flex items-center justify-between p-4 rounded-xl transition-all border ${dose.isCurrent
                                                    ? 'bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.15)] transform scale-[1.02]'
                                                    : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${dose.isCurrent ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'
                                                        }`}>
                                                        <Pill size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-white">{dose.name}</p>
                                                        <p className="text-sm text-slate-400">{dose.dosage}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className={`font-semibold ${dose.isCurrent ? 'text-emerald-400' : 'text-white'}`}>
                                                        {formatTime(dose.time)}
                                                    </p>
                                                    {dose.isCurrent && (
                                                        <span className="text-xs text-emerald-500 animate-pulse">Due now</span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </>
                                )}

                                {/* Past */}
                                {pastDoses.length > 0 && (
                                    <>
                                        <h3 className="text-xs uppercase tracking-wider text-slate-500 font-medium mt-6 mb-2 ml-1">Completed</h3>
                                        {pastDoses.map((dose, idx) => (
                                            <div
                                                key={`past-${dose.medicineId}-${dose.time}-${idx}`}
                                                className="flex items-center justify-between p-4 rounded-xl bg-slate-800/20 border border-slate-800 opacity-60 hover:opacity-100 transition-opacity"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                                        <CheckCircle size={20} className="text-emerald-500/60" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-300 line-through">{dose.name}</p>
                                                        <p className="text-sm text-slate-500">{dose.dosage}</p>
                                                    </div>
                                                </div>
                                                <p className="text-slate-500">{formatTime(dose.time)}</p>
                                            </div>
                                        ))}
                                    </>
                                )}
                            </div>
                        )}
                    </GlassCard>
                </div>

                {/* Health Summary - Bento Item */}
                <BentoGridItem
                    className="md:col-span-1"
                    title="Health Summary"
                    description="Your latest vitals"
                    header={
                        <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 border border-slate-700/50">
                            <div className="space-y-4 w-full">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-red-400">
                                        <Heart size={18} /> <span className="text-sm">BP</span>
                                    </div>
                                    <span className="text-white font-medium">
                                        {healthSummary?.latestVitals?.blood_pressure_systolic
                                            ? `${healthSummary.latestVitals.blood_pressure_systolic}/${healthSummary.latestVitals.blood_pressure_diastolic}`
                                            : '--/--'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-pink-400">
                                        <Activity size={18} /> <span className="text-sm">HR</span>
                                    </div>
                                    <span className="text-white font-medium">
                                        {healthSummary?.latestVitals?.heart_rate || '--'} <span className="text-xs text-slate-500">bpm</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    }
                    icon={<Activity className="h-4 w-4 text-emerald-500" />}
                />

                {/* Quick Actions Grid (Nested in Bento) */}
                <div className="md:col-span-1 grid grid-cols-2 gap-4 h-full">
                    <Link to="/medications" className="group">
                        <GlassCard className="h-full p-4 flex flex-col items-center justify-center text-center hover:border-emerald-500/50 cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                                <Pill size={20} className="text-emerald-400" />
                            </div>
                            <span className="text-sm font-medium text-slate-300 group-hover:text-white">Add Meds</span>
                        </GlassCard>
                    </Link>

                    <Link to="/health-log" className="group">
                        <GlassCard className="h-full p-4 flex flex-col items-center justify-center text-center hover:border-blue-500/50 cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                                <TrendingUp size={20} className="text-blue-400" />
                            </div>
                            <span className="text-sm font-medium text-slate-300 group-hover:text-white">Log Vitals</span>
                        </GlassCard>
                    </Link>

                    <Link to="/doctors" className="group">
                        <GlassCard className="h-full p-4 flex flex-col items-center justify-center text-center hover:border-indigo-500/50 cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                                <Search size={20} className="text-indigo-400" />
                            </div>
                            <span className="text-sm font-medium text-slate-300 group-hover:text-white">Find Doctor</span>
                        </GlassCard>
                    </Link>

                    <Link to="/health-trends" className="group">
                        <GlassCard className="h-full p-4 flex flex-col items-center justify-center text-center hover:border-amber-500/50 cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
                                <Activity size={20} className="text-amber-400" />
                            </div>
                            <span className="text-sm font-medium text-slate-300 group-hover:text-white">Trends</span>
                        </GlassCard>
                    </Link>
                </div>

                {/* Upcoming Appointments Widget - Full Width */}
                <div className="md:col-span-2">
                    <GlassCard className="h-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                                    <Calendar size={20} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-white">Upcoming Appointments</h3>
                                    <p className="text-sm text-slate-400">Next scheduled visits</p>
                                </div>
                            </div>
                            <Link to="/appointments" className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 text-sm font-medium">
                                View All <ChevronRight size={16} />
                            </Link>
                        </div>

                        {upcomingAppointments.length === 0 ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 rounded-full bg-slate-800/50 mx-auto flex items-center justify-center mb-3">
                                    <Calendar size={24} className="text-slate-500" />
                                </div>
                                <p className="text-slate-400 text-sm mb-3">No upcoming appointments</p>
                                <Link to="/doctors" className="text-emerald-400 hover:text-emerald-300 text-sm font-medium inline-flex items-center gap-1">
                                    Book an appointment <ChevronRight size={14} />
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {upcomingAppointments.map((apt, idx) => {
                                    const aptDate = new Date(apt.appointment_date);
                                    const formattedDate = aptDate.toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric'
                                    });
                                    const formattedTime = apt.appointment_time.substring(0, 5);

                                    return (
                                        <div
                                            key={apt.id}
                                            className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 hover:bg-slate-800/50 hover:border-emerald-500/30 transition-all group"
                                        >
                                            <div className="flex-shrink-0">
                                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex flex-col items-center justify-center">
                                                    <span className="text-xs text-emerald-400 font-medium">{formattedDate.split(' ')[0]}</span>
                                                    <span className="text-lg font-bold text-white">{formattedDate.split(' ')[1]}</span>
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-white truncate">{apt.doctor_name}</p>
                                                <p className="text-sm text-slate-400 truncate">{apt.doctor_specialty}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Clock size={12} className="text-slate-500" />
                                                    <span className="text-xs text-slate-500">{formattedTime}</span>
                                                </div>
                                            </div>
                                            <ChevronRight size={16} className="text-slate-600 group-hover:text-emerald-400 transition-colors" />
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </GlassCard>
                </div>
            </BentoGrid>
        </div>
    );
};

export default Dashboard;
