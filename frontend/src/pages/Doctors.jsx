import { useState, useEffect } from 'react';
import { doctorAPI, appointmentAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import {
    Search,
    Stethoscope,
    Phone,
    Mail,
    MapPin,
    Building2,
    Plus,
    Loader,
    AlertCircle,
    User,
    Edit2,
    Trash2,
    X,
    Save,
    FileText,
    Calendar,
    CheckCircle
} from 'lucide-react';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSpecialty, setSelectedSpecialty] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);

    // Appointment modal state
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [appointmentData, setAppointmentData] = useState({
        appointment_date: '',
        appointment_time: '',
        reason: ''
    });
    const [appointmentSuccess, setAppointmentSuccess] = useState('');

    // Delete confirmation state
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [doctorToDelete, setDoctorToDelete] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        specialty: '',
        hospital: '',
        phone: '',
        email: '',
        address: '',
        notes: ''
    });
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        fetchDoctors();
        fetchSpecialties();
    }, []);

    const fetchSpecialties = async () => {
        try {
            const response = await doctorAPI.getSpecialties();
            setSpecialties(response.data);
        } catch (err) {
            console.error('Failed to fetch specialties:', err);
        }
    };

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const response = await doctorAPI.getAll(searchQuery, selectedSpecialty);
            setDoctors(response.data);
        } catch (err) {
            setError('Failed to load doctors');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const debounce = setTimeout(() => {
            fetchDoctors();
        }, 300);
        return () => clearTimeout(debounce);
    }, [searchQuery, selectedSpecialty]);

    const handleOpenModal = (doctor = null) => {
        if (doctor) {
            setEditingDoctor(doctor);
            setFormData({
                name: doctor.name,
                specialty: doctor.specialty,
                hospital: doctor.hospital || '',
                phone: doctor.phone || '',
                email: doctor.email || '',
                address: doctor.address || '',
                notes: doctor.notes || ''
            });
        } else {
            setEditingDoctor(null);
            setFormData({
                name: '',
                specialty: '',
                hospital: '',
                phone: '',
                email: '',
                address: '',
                notes: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingDoctor(null);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setError('');

        try {
            if (editingDoctor) {
                await doctorAPI.update(editingDoctor.id, formData);
            } else {
                await doctorAPI.create(formData);
            }
            fetchDoctors();
            fetchSpecialties(); // Refresh specialties list
            handleCloseModal();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save doctor');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (id) => {
        setDoctorToDelete(id);
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        try {
            await doctorAPI.delete(doctorToDelete);
            fetchDoctors();
        } catch (err) {
            setError('Failed to delete doctor');
        }
    };

    // Appointment modal handlers
    const handleOpenAppointmentModal = (doctor) => {
        setSelectedDoctor(doctor);
        setAppointmentData({
            appointment_date: '',
            appointment_time: '',
            reason: ''
        });
        setAppointmentSuccess('');
        setError('');
        setIsAppointmentModalOpen(true);
    };

    const handleCloseAppointmentModal = () => {
        setIsAppointmentModalOpen(false);
        setSelectedDoctor(null);
        setAppointmentSuccess('');
    };

    const handleBookAppointment = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setError('');

        try {
            await appointmentAPI.createForDoctor(selectedDoctor.id, appointmentData);
            setAppointmentSuccess('Appointment booked successfully!');
            setTimeout(() => {
                handleCloseAppointmentModal();
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to book appointment');
        } finally {
            setFormLoading(false);
        }
    };

    const getSpecialtyColor = (specialty) => {
        const colors = {
            'Cardiologist': 'from-red-500 to-pink-600',
            'Neurologist': 'from-purple-500 to-indigo-600',
            'Dermatologist': 'from-amber-500 to-orange-600',
            'Orthopedic Surgeon': 'from-blue-500 to-cyan-600',
            'Pediatrician': 'from-green-500 to-teal-600',
            'Endocrinologist': 'from-yellow-500 to-amber-600',
            'Psychiatrist': 'from-indigo-500 to-purple-600',
            'Gastroenterologist': 'from-rose-500 to-red-600',
            'Ophthalmologist': 'from-cyan-500 to-blue-600',
            'Pulmonologist': 'from-teal-500 to-green-600',
            'General Practitioner': 'from-emerald-500 to-green-600',
            'Dentist': 'from-blue-400 to-blue-600'
        };
        // Default color if not in list
        return colors[specialty] || 'from-indigo-500 to-violet-600';
    };

    const predefinedSpecialties = [
        'General Practitioner', 'Cardiologist', 'Neurologist', 'Dermatologist',
        'Orthopedic Surgeon', 'Pediatrician', 'Endocrinologist', 'Psychiatrist',
        'Gastroenterologist', 'Ophthalmologist', 'Pulmonologist', 'Dentist', 'ENT', 'Gynecologist'
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-8">
            {/* Header */}
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                        <Stethoscope className="text-indigo-400" />
                        My Doctors
                    </h1>
                    <p className="text-slate-400 mt-1">Manage your personal list of healthcare providers</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="btn-primary flex items-center gap-2 self-start md:self-auto"
                >
                    <Plus size={20} />
                    Add Doctor
                </button>
            </div>

            {/* Search and Filter */}
            <div className="glass-card p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search Input */}
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="input-field pl-12"
                            placeholder="Search by name, specialty, or hospital..."
                        />
                    </div>

                    {/* Specialty Filter */}
                    <div className="md:w-64 relative">
                        <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                        <select
                            value={selectedSpecialty}
                            onChange={(e) => setSelectedSpecialty(e.target.value)}
                            className="input-field pl-12 appearance-none cursor-pointer"
                        >
                            <option value="">All Specialties</option>
                            {specialties.map(specialty => (
                                <option key={specialty} value={specialty}>{specialty}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            {/* Results */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader className="w-8 h-8 text-indigo-400 animate-spin" />
                </div>
            ) : doctors.length === 0 ? (
                <div className="glass-card p-12 text-center animate-fade-in">
                    <div className="w-20 h-20 rounded-full bg-slate-800/50 mx-auto flex items-center justify-center mb-6">
                        <User size={40} className="text-slate-500" />
                    </div>
                    {searchQuery || selectedSpecialty ? (
                        <>
                            <h3 className="text-xl font-semibold text-white mb-2">No doctors found</h3>
                            <p className="text-slate-400">Try adjusting your search criteria</p>
                        </>
                    ) : (
                        <>
                            <h3 className="text-xl font-semibold text-white mb-2">No doctors added yet</h3>
                            <p className="text-slate-400 mb-6">Add your healthcare providers to keep their contact info handy.</p>
                            <button onClick={() => handleOpenModal()} className="btn-secondary">
                                Add Your First Doctor
                            </button>
                        </>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {doctors.map((doctor, idx) => (
                        <div
                            key={doctor.id}
                            className="glass-card medicine-card overflow-hidden animate-fade-in group"
                            style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                            {/* Header with gradient */}
                            <div className={`p-6 bg-gradient-to-br ${getSpecialtyColor(doctor.specialty)} relative`}>
                                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleOpenModal(doctor)}
                                        className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                                        title="Edit"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(doctor.id)}
                                        className="p-2 rounded-lg bg-white/20 hover:bg-red-500/80 text-white transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-2xl shadow-inner">
                                        {doctor.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white text-lg line-clamp-1" title={doctor.name}>{doctor.name}</h3>
                                        <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-black/20 text-white text-xs font-medium border border-white/10">
                                            {doctor.specialty}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6 space-y-4">
                                {doctor.hospital && (
                                    <div className="flex items-start gap-3 text-sm">
                                        <Building2 size={18} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                                        <span className="text-slate-300 font-medium">{doctor.hospital}</span>
                                    </div>
                                )}

                                <div className="space-y-3 pt-2">
                                    {doctor.phone && (
                                        <div className="flex items-center gap-3 text-sm group/item">
                                            <Phone size={16} className="text-slate-500 group-hover/item:text-indigo-400 transition-colors" />
                                            <a
                                                href={`tel:${doctor.phone}`}
                                                className="text-slate-400 hover:text-indigo-400 transition-colors"
                                            >
                                                {doctor.phone}
                                            </a>
                                        </div>
                                    )}

                                    {doctor.email && (
                                        <div className="flex items-center gap-3 text-sm group/item">
                                            <Mail size={16} className="text-slate-500 group-hover/item:text-indigo-400 transition-colors" />
                                            <a
                                                href={`mailto:${doctor.email}`}
                                                className="text-slate-400 hover:text-indigo-400 transition-colors truncate"
                                            >
                                                {doctor.email}
                                            </a>
                                        </div>
                                    )}

                                    {doctor.address && (
                                        <div className="flex items-start gap-3 text-sm group/item">
                                            <MapPin size={16} className="text-slate-500 mt-0.5 group-hover/item:text-indigo-400 transition-colors" />
                                            <span className="text-slate-400">{doctor.address}</span>
                                        </div>
                                    )}

                                    {doctor.notes && (
                                        <div className="flex items-start gap-3 text-sm pt-2 border-t border-slate-700/50 mt-2">
                                            <FileText size={16} className="text-slate-500 mt-0.5" />
                                            <p className="text-slate-400 italic line-clamp-2">{doctor.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="px-6 pb-6 pt-2 flex flex-wrap gap-3">
                                <button
                                    onClick={() => handleOpenAppointmentModal(doctor)}
                                    className="flex-1 min-w-[140px] py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-emerald-500/20"
                                >
                                    <Calendar size={14} /> Book Appointment
                                </button>
                                {doctor.phone && (
                                    <a
                                        href={`tel:${doctor.phone}`}
                                        className="flex-1 min-w-[100px] py-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-indigo-500/20"
                                    >
                                        <Phone size={14} /> Call
                                    </a>
                                )}
                                {doctor.email && (
                                    <a
                                        href={`mailto:${doctor.email}`}
                                        className="flex-1 min-w-[100px] py-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-sm font-medium flex items-center justify-center gap-2 transition-colors border border-indigo-500/20"
                                    >
                                        <Mail size={14} /> Email
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleCloseModal}></div>
                    <div className="relative w-full max-w-lg glass-card p-0 overflow-hidden animate-slide-up shadow-2xl">
                        <div className="p-6 border-b border-white/10 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-white">
                                {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
                            </h2>
                            <button onClick={handleCloseModal} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
                            <div>
                                <label className="input-label">Doctor's Name *</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="input-field pl-12"
                                        placeholder="Dr. John Doe"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Specialty *</label>
                                <div className="relative">
                                    <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="text"
                                        required
                                        list="specialty-options"
                                        value={formData.specialty}
                                        onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                                        className="input-field pl-12"
                                        placeholder="e.g. Cardiologist"
                                    />
                                    <datalist id="specialty-options">
                                        {predefinedSpecialties.map(s => (
                                            <option key={s} value={s} />
                                        ))}
                                    </datalist>
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Hospital / Clinic</label>
                                <div className="relative">
                                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="text"
                                        value={formData.hospital}
                                        onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                                        className="input-field pl-12"
                                        placeholder="City General Hospital"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="input-label">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="input-field pl-12"
                                            placeholder="+1 (555) 000-0000"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="input-label">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="input-field pl-12"
                                            placeholder="doctor@example.com"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Address</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-4 text-slate-500" size={18} />
                                    <textarea
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        className="input-field pl-12 py-3 min-h-[80px]"
                                        placeholder="Clinic address..."
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Notes</label>
                                <div className="relative">
                                    <FileText className="absolute left-4 top-4 text-slate-500" size={18} />
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        className="input-field pl-12 py-3 min-h-[80px]"
                                        placeholder="Office hours, insurance info, etc..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={handleCloseModal} className="btn-secondary">
                                    Cancel
                                </button>
                                <button type="submit" disabled={formLoading} className="btn-primary flex items-center gap-2">
                                    {formLoading ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
                                    {editingDoctor ? 'Update Doctor' : 'Save Doctor'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Appointment Booking Modal */}
            {isAppointmentModalOpen && selectedDoctor && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleCloseAppointmentModal}></div>
                    <div className="relative w-full max-w-lg glass-card p-0 overflow-hidden animate-slide-up shadow-2xl">
                        <div className="p-6 border-b border-white/10 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-white">Book Appointment</h2>
                                <p className="text-sm text-slate-400 mt-1">Schedule appointment with {selectedDoctor.name}</p>
                            </div>
                            <button onClick={handleCloseAppointmentModal} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleBookAppointment} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            {/* Success Message */}
                            {appointmentSuccess && (
                                <div className="flex items-center gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 animate-fade-in">
                                    <CheckCircle size={20} />
                                    <span>{appointmentSuccess}</span>
                                </div>
                            )}

                            {/* Error Message */}
                            {error && (
                                <div className="flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                                    <AlertCircle size={20} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Doctor Info Display */}
                            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-lg">
                                        {selectedDoctor.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white">{selectedDoctor.name}</p>
                                        <p className="text-sm text-slate-400">{selectedDoctor.specialty}</p>
                                        {selectedDoctor.hospital && (
                                            <p className="text-xs text-slate-500">{selectedDoctor.hospital}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Date Picker */}
                                <div>
                                    <label className="input-label">Appointment Date *</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                        <input
                                            type="date"
                                            required
                                            value={appointmentData.appointment_date}
                                            onChange={(e) => setAppointmentData({ ...appointmentData, appointment_date: e.target.value })}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="input-field pl-12"
                                        />
                                    </div>
                                </div>

                                {/* Time Picker */}
                                <div>
                                    <label className="input-label">Appointment Time *</label>
                                    <input
                                        type="time"
                                        required
                                        value={appointmentData.appointment_time}
                                        onChange={(e) => setAppointmentData({ ...appointmentData, appointment_time: e.target.value })}
                                        className="input-field"
                                    />
                                </div>
                            </div>

                            {/* Reason */}
                            <div>
                                <label className="input-label">Reason for Visit</label>
                                <div className="relative">
                                    <FileText className="absolute left-4 top-4 text-slate-500" size={18} />
                                    <textarea
                                        value={appointmentData.reason}
                                        onChange={(e) => setAppointmentData({ ...appointmentData, reason: e.target.value })}
                                        className="input-field pl-12 py-3 min-h-[100px]"
                                        placeholder="Describe the reason for your visit..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={handleCloseAppointmentModal} className="btn-secondary">
                                    Cancel
                                </button>
                                <button type="submit" disabled={formLoading || appointmentSuccess} className="btn-primary flex items-center gap-2">
                                    {formLoading ? <Loader size={18} className="animate-spin" /> : <Calendar size={18} />}
                                    Book Appointment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                isOpen={deleteConfirmOpen}
                onClose={() => setDeleteConfirmOpen(false)}
                onConfirm={confirmDelete}
                title="Remove Doctor"
                message="Are you sure you want to remove this doctor? This action cannot be undone."
                confirmText="Remove"
                cancelText="Cancel"
                variant="danger"
            />
        </div>
    );
};

export default Doctors;
