import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import {
    Calendar,
    Clock,
    User,
    Stethoscope,
    Building2,
    MapPin,
    Loader,
    AlertCircle,
    CheckCircle,
    XCircle,
    Edit2,
    FileText,
    Phone,
    Plus
} from 'lucide-react';

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [upcomingAppointments, setUpcomingAppointments] = useState([]);
    const [pastAppointments, setPastAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('upcoming'); // 'upcoming', 'past', 'all'

    // Cancel confirmation state
    const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
    const [appointmentToCancel, setAppointmentToCancel] = useState(null);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const response = await appointmentAPI.getAll();
            const allAppointments = response.data;

            // Sort appointments by date and time
            const sorted = allAppointments.sort((a, b) => {
                const dateA = new Date(`${a.appointment_date}T${a.appointment_time}`);
                const dateB = new Date(`${b.appointment_date}T${b.appointment_time}`);
                return dateA - dateB;
            });

            // Separate upcoming and past appointments
            const now = new Date();
            const upcoming = sorted.filter(apt => {
                const aptDate = new Date(`${apt.appointment_date}T${apt.appointment_time}`);
                return aptDate > now && apt.status === 'scheduled';
            });

            const past = sorted.filter(apt => {
                const aptDate = new Date(`${apt.appointment_date}T${apt.appointment_time}`);
                return aptDate <= now || apt.status !== 'scheduled';
            }).reverse(); // Most recent first for past appointments

            setAppointments(sorted);
            setUpcomingAppointments(upcoming);
            setPastAppointments(past);
        } catch (err) {
            setError('Failed to load appointments');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelAppointment = async (id) => {
        setAppointmentToCancel(id);
        setCancelConfirmOpen(true);
    };

    const confirmCancel = async () => {
        try {
            await appointmentAPI.cancel(appointmentToCancel);
            fetchAppointments();
        } catch (err) {
            setError('Failed to cancel appointment');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (timeString) => {
        return timeString.substring(0, 5); // HH:MM format
    };

    const getTimeUntil = (dateString, timeString) => {
        const appointmentDate = new Date(`${dateString}T${timeString}`);
        const now = new Date();
        const diff = appointmentDate - now;

        if (diff < 0) return 'Past';

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

        if (days > 0) return `In ${days} day${days > 1 ? 's' : ''}`;
        if (hours > 0) return `In ${hours} hour${hours > 1 ? 's' : ''}`;
        return 'Soon';
    };

    const getStatusBadge = (status) => {
        const badges = {
            scheduled: { color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: CheckCircle, label: 'Scheduled' },
            completed: { color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: CheckCircle, label: 'Completed' },
            cancelled: { color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: XCircle, label: 'Cancelled' }
        };
        const badge = badges[status] || badges.scheduled;
        const Icon = badge.icon;

        return (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${badge.color}`}>
                <Icon size={12} />
                {badge.label}
            </span>
        );
    };

    const displayedAppointments = filter === 'upcoming' ? upcomingAppointments :
        filter === 'past' ? pastAppointments : appointments;

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                    <Calendar className="text-emerald-400" />
                    My Appointments
                </h1>
                <p className="text-slate-400 mt-1">Track your upcoming and past medical appointments</p>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setFilter('upcoming')}
                    className={`px-6 py-3 rounded-xl font-medium transition-all ${filter === 'upcoming'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                >
                    Upcoming ({upcomingAppointments.length})
                </button>
                <button
                    onClick={() => setFilter('past')}
                    className={`px-6 py-3 rounded-xl font-medium transition-all ${filter === 'past'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                >
                    Past ({pastAppointments.length})
                </button>
            </div>

            {/* Appointments List */}
            {displayedAppointments.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <div className="w-20 h-20 rounded-full bg-slate-800/50 mx-auto flex items-center justify-center mb-6">
                        <Calendar size={40} className="text-slate-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                        No {filter} appointments
                    </h3>
                    <p className="text-slate-400 mb-6">
                        {filter === 'upcoming'
                            ? 'You don\'t have any upcoming appointments scheduled.'
                            : 'You don\'t have any past appointments.'}
                    </p>
                    {filter === 'upcoming' && (
                        <Link to="/doctors" className="btn-primary inline-flex items-center gap-2">
                            <Plus size={18} />
                            Book an Appointment
                        </Link>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {displayedAppointments.map((appointment, idx) => (
                        <div
                            key={appointment.id}
                            className="glass-card p-6 hover:shadow-xl transition-all duration-300 animate-fade-in"
                            style={{ animationDelay: `${idx * 0.05}s` }}
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                {/* Left: Appointment Info */}
                                <div className="flex-1 space-y-4">
                                    {/* Date and Time */}
                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                                                <Calendar className="text-white" size={24} />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-white">
                                                    {formatDate(appointment.appointment_date)}
                                                </p>
                                                <div className="flex items-center gap-2 text-sm text-slate-400">
                                                    <Clock size={14} />
                                                    {formatTime(appointment.appointment_time)}
                                                    {appointment.status === 'scheduled' && (
                                                        <span className="text-emerald-400">• {getTimeUntil(appointment.appointment_date, appointment.appointment_time)}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        {getStatusBadge(appointment.status)}
                                    </div>

                                    {/* Doctor Info */}
                                    <div className="flex items-start gap-3">
                                        <Stethoscope size={18} className="text-emerald-400 mt-0.5" />
                                        <div>
                                            <p className="font-semibold text-white">{appointment.doctor_name}</p>
                                            <p className="text-sm text-slate-400">{appointment.doctor_specialty}</p>
                                            {appointment.doctor_hospital && (
                                                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                                                    <Building2 size={12} />
                                                    {appointment.doctor_hospital}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Reason */}
                                    {appointment.reason && (
                                        <div className="flex items-start gap-3 pt-2 border-t border-slate-700/50">
                                            <FileText size={16} className="text-slate-500 mt-0.5" />
                                            <p className="text-sm text-slate-400 italic">{appointment.reason}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Right: Actions */}
                                {appointment.status === 'scheduled' && (
                                    <div className="flex md:flex-col gap-3">
                                        {appointment.doctor_phone && (
                                            <a
                                                href={`tel:${appointment.doctor_phone}`}
                                                className="btn-secondary flex items-center justify-center gap-2 whitespace-nowrap"
                                            >
                                                <Phone size={16} />
                                                Call
                                            </a>
                                        )}
                                        <button
                                            onClick={() => handleCancelAppointment(appointment.id)}
                                            className="px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-red-500/20"
                                        >
                                            <XCircle size={16} />
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Cancel Confirmation Dialog */}
            <ConfirmDialog
                isOpen={cancelConfirmOpen}
                onClose={() => setCancelConfirmOpen(false)}
                onConfirm={confirmCancel}
                title="Cancel Appointment"
                message="Are you sure you want to cancel this appointment? This action cannot be undone."
                confirmText="Cancel Appointment"
                cancelText="Keep Appointment"
                variant="warning"
            />
        </div>
    );
};

export default Appointments;
