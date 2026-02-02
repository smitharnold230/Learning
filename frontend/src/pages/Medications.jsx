import { useState, useEffect } from 'react';
import { medicineAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import {
    Plus,
    Pill,
    Clock,
    Edit2,
    Trash2,
    X,
    Save,
    AlertCircle,
    Loader,
    CheckCircle
} from 'lucide-react';

const Medications = () => {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingMedicine, setEditingMedicine] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        dosage: '',
        frequency: 'Once daily',
        timeSlots: ['08:00'],
        notes: ''
    });
    const [saving, setSaving] = useState(false);

    // Delete confirmation state
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [medicineToDelete, setMedicineToDelete] = useState(null);

    useEffect(() => {
        fetchMedicines();
    }, []);

    const fetchMedicines = async () => {
        try {
            setLoading(true);
            const response = await medicineAPI.getAll();
            setMedicines(response.data);
        } catch (err) {
            setError('Failed to load medications');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (medicine = null) => {
        if (medicine) {
            setEditingMedicine(medicine);
            setFormData({
                name: medicine.name,
                dosage: medicine.dosage,
                frequency: medicine.frequency,
                timeSlots: medicine.time_slots.map(t => t.slice(0, 5)),
                notes: medicine.notes || ''
            });
        } else {
            setEditingMedicine(null);
            setFormData({
                name: '',
                dosage: '',
                frequency: 'Once daily',
                timeSlots: ['08:00'],
                notes: ''
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingMedicine(null);
        setError('');
    };

    const handleAddTimeSlot = () => {
        setFormData(prev => ({
            ...prev,
            timeSlots: [...prev.timeSlots, '12:00']
        }));
    };

    const handleRemoveTimeSlot = (index) => {
        if (formData.timeSlots.length > 1) {
            setFormData(prev => ({
                ...prev,
                timeSlots: prev.timeSlots.filter((_, i) => i !== index)
            }));
        }
    };

    const handleTimeSlotChange = (index, value) => {
        setFormData(prev => ({
            ...prev,
            timeSlots: prev.timeSlots.map((slot, i) => i === index ? value : slot)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            if (editingMedicine) {
                await medicineAPI.update(editingMedicine.id, formData);
                setSuccess('Medication updated successfully');
            } else {
                await medicineAPI.create(formData);
                setSuccess('Medication added successfully');
            }
            handleCloseModal();
            fetchMedicines();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save medication');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        setMedicineToDelete(id);
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        try {
            await medicineAPI.delete(medicineToDelete);
            setSuccess('Medication deleted successfully');
            fetchMedicines();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to delete medication');
        }
    };

    const formatTime = (time) => {
        const [hours, minutes] = time.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const frequencyOptions = [
        'Once daily',
        'Twice daily',
        '3 times daily',
        '4 times daily',
        'Every 4 hours',
        'Every 6 hours',
        'Every 8 hours',
        'Every 12 hours',
        'As needed',
        'Weekly'
    ];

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
                    <h1 className="text-2xl md:text-3xl font-bold text-white">Medications</h1>
                    <p className="text-slate-400 mt-1">Manage your medication schedule</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Medicine
                </button>
            </div>

            {/* Success Message */}
            {success && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 animate-fade-in">
                    <CheckCircle size={20} />
                    <span>{success}</span>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            {/* Medications Grid */}
            {medicines.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <Pill size={64} className="mx-auto text-slate-600 mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No medications yet</h3>
                    <p className="text-slate-400 mb-6">Start by adding your first medication to track</p>
                    <button
                        onClick={() => handleOpenModal()}
                        className="btn-primary inline-flex items-center gap-2"
                    >
                        <Plus size={20} />
                        Add Your First Medicine
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {medicines.map((medicine, idx) => (
                        <div
                            key={medicine.id}
                            className="glass-card medicine-card p-6 animate-fade-in"
                            style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${medicine.active
                                        ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                                        : 'bg-slate-700'
                                        }`}>
                                        <Pill size={24} className="text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-white text-lg">{medicine.name}</h3>
                                        <p className="text-slate-400 text-sm">{medicine.dosage}</p>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => handleOpenModal(medicine)}
                                        className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(medicine.id)}
                                        className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-slate-400">
                                    <Clock size={16} />
                                    <span className="text-sm">{medicine.frequency}</span>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {medicine.time_slots.map((time, idx) => (
                                        <span key={idx} className="time-chip">
                                            <Clock size={12} />
                                            {formatTime(time)}
                                        </span>
                                    ))}
                                </div>

                                {medicine.notes && (
                                    <p className="text-sm text-slate-500 italic mt-3">
                                        "{medicine.notes}"
                                    </p>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t border-white/10">
                                <span className={`badge ${medicine.active ? 'badge-success' : 'badge-warning'}`}>
                                    {medicine.active ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-semibold text-white">
                                {editingMedicine ? 'Edit Medication' : 'Add New Medication'}
                            </h2>
                            <button
                                onClick={handleCloseModal}
                                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {error && (
                                <div className="flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                                    <AlertCircle size={20} />
                                    <span className="text-sm">{error}</span>
                                </div>
                            )}

                            <div>
                                <label className="input-label">Medicine Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    className="input-field"
                                    placeholder="e.g., Aspirin"
                                    required
                                />
                            </div>

                            <div>
                                <label className="input-label">Dosage *</label>
                                <input
                                    type="text"
                                    value={formData.dosage}
                                    onChange={(e) => setFormData(prev => ({ ...prev, dosage: e.target.value }))}
                                    className="input-field"
                                    placeholder="e.g., 100mg"
                                    required
                                />
                            </div>

                            <div>
                                <label className="input-label">Frequency *</label>
                                <select
                                    value={formData.frequency}
                                    onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value }))}
                                    className="input-field"
                                    required
                                >
                                    {frequencyOptions.map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="input-label">Time Slots *</label>
                                <div className="space-y-3">
                                    {formData.timeSlots.map((time, idx) => (
                                        <div key={idx} className="flex gap-2">
                                            <input
                                                type="time"
                                                value={time}
                                                onChange={(e) => handleTimeSlotChange(idx, e.target.value)}
                                                className="input-field flex-1"
                                                required
                                            />
                                            {formData.timeSlots.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveTimeSlot(idx)}
                                                    className="p-3 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
                                                >
                                                    <X size={20} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={handleAddTimeSlot}
                                        className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                                    >
                                        <Plus size={16} />
                                        Add another time
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="input-label">Notes (optional)</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                                    className="input-field min-h-[80px] resize-none"
                                    placeholder="e.g., Take with food"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                                >
                                    {saving ? (
                                        <Loader className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <Save size={20} />
                                            {editingMedicine ? 'Update' : 'Add Medicine'}
                                        </>
                                    )}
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
                title="Delete Medication"
                message="Are you sure you want to delete this medication? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="danger"
            />
        </div>
    );
};

export default Medications;
