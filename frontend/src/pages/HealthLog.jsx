import { useState } from 'react';
import { healthLogAPI } from '../services/api';
import {
    Heart,
    Activity,
    Thermometer,
    FileText,
    Save,
    AlertCircle,
    CheckCircle,
    Loader,
    Gauge
} from 'lucide-react';

const HealthLog = () => {
    const [activeTab, setActiveTab] = useState('vitals');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Vitals form state
    const [vitals, setVitals] = useState({
        bloodPressureSystolic: '',
        bloodPressureDiastolic: '',
        heartRate: '',
        temperature: ''
    });

    // Symptoms form state
    const [symptoms, setSymptoms] = useState({
        symptomNotes: '',
        symptomIntensity: 5
    });

    const handleVitalsSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await healthLogAPI.logVitals({
                bloodPressureSystolic: vitals.bloodPressureSystolic ? parseInt(vitals.bloodPressureSystolic) : null,
                bloodPressureDiastolic: vitals.bloodPressureDiastolic ? parseInt(vitals.bloodPressureDiastolic) : null,
                heartRate: vitals.heartRate ? parseInt(vitals.heartRate) : null,
                temperature: vitals.temperature ? parseFloat(vitals.temperature) : null
            });

            setSuccess('Vitals logged successfully!');
            setVitals({
                bloodPressureSystolic: '',
                bloodPressureDiastolic: '',
                heartRate: '',
                temperature: ''
            });
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to log vitals');
        } finally {
            setLoading(false);
        }
    };

    const handleSymptomsSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await healthLogAPI.logSymptoms({
                symptomNotes: symptoms.symptomNotes,
                symptomIntensity: symptoms.symptomIntensity
            });

            setSuccess('Symptoms logged successfully!');
            setSymptoms({
                symptomNotes: '',
                symptomIntensity: 5
            });
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to log symptoms');
        } finally {
            setLoading(false);
        }
    };

    const getIntensityColor = (intensity) => {
        if (intensity <= 3) return 'bg-green-500';
        if (intensity <= 6) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const getIntensityLabel = (intensity) => {
        if (intensity <= 3) return 'Mild';
        if (intensity <= 6) return 'Moderate';
        return 'Severe';
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-white">Health Log</h1>
                <p className="text-slate-400 mt-1">Record your vitals and symptoms</p>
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

            {/* Tabs */}
            <div className="flex justify-center gap-2 mb-6">
                <button
                    onClick={() => setActiveTab('vitals')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${activeTab === 'vitals'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                >
                    <Heart size={20} />
                    Vitals
                </button>
                <button
                    onClick={() => setActiveTab('symptoms')}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${activeTab === 'symptoms'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                        }`}
                >
                    <FileText size={20} />
                    Symptoms
                </button>
            </div>

            {/* Vitals Tab */}
            {activeTab === 'vitals' && (
                <div className="max-w-3xl mx-auto glass-card p-8 animate-fade-in">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
                            <Heart size={28} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-white">Log Your Vitals</h2>
                            <p className="text-slate-400">Track blood pressure, heart rate, and temperature</p>
                        </div>
                    </div>

                    <form onSubmit={handleVitalsSubmit} className="space-y-6">
                        {/* Blood Pressure */}
                        <div>
                            <label className="input-label flex items-center gap-2">
                                <Heart size={16} className="text-red-400" />
                                Blood Pressure (mmHg)
                            </label>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <input
                                        type="number"
                                        value={vitals.bloodPressureSystolic}
                                        onChange={(e) => setVitals(prev => ({ ...prev, bloodPressureSystolic: e.target.value }))}
                                        className="input-field"
                                        placeholder="Systolic (120)"
                                        min="60"
                                        max="250"
                                    />
                                    <span className="text-xs text-slate-500 mt-1 block">Top number</span>
                                </div>
                                <span className="text-2xl text-slate-500 self-start pt-3">/</span>
                                <div className="flex-1">
                                    <input
                                        type="number"
                                        value={vitals.bloodPressureDiastolic}
                                        onChange={(e) => setVitals(prev => ({ ...prev, bloodPressureDiastolic: e.target.value }))}
                                        className="input-field"
                                        placeholder="Diastolic (80)"
                                        min="40"
                                        max="150"
                                    />
                                    <span className="text-xs text-slate-500 mt-1 block">Bottom number</span>
                                </div>
                            </div>
                        </div>

                        {/* Heart Rate */}
                        <div>
                            <label className="input-label flex items-center gap-2">
                                <Activity size={16} className="text-pink-400" />
                                Heart Rate (bpm)
                            </label>
                            <input
                                type="number"
                                value={vitals.heartRate}
                                onChange={(e) => setVitals(prev => ({ ...prev, heartRate: e.target.value }))}
                                className="input-field"
                                placeholder="e.g., 72"
                                min="30"
                                max="220"
                            />
                        </div>

                        {/* Temperature */}
                        <div>
                            <label className="input-label flex items-center gap-2">
                                <Thermometer size={16} className="text-orange-400" />
                                Body Temperature (°F)
                            </label>
                            <input
                                type="number"
                                step="0.1"
                                value={vitals.temperature}
                                onChange={(e) => setVitals(prev => ({ ...prev, temperature: e.target.value }))}
                                className="input-field"
                                placeholder="e.g., 98.6"
                                min="95"
                                max="108"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || (!vitals.bloodPressureSystolic && !vitals.heartRate && !vitals.temperature)}
                            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <Loader className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <Save size={20} />
                                    Save Vitals
                                </>
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* Symptoms Tab */}
            {activeTab === 'symptoms' && (
                <div className="max-w-3xl mx-auto glass-card p-8 animate-fade-in">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                            <FileText size={28} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-white">Log Symptoms</h2>
                            <p className="text-slate-400">Track how you're feeling today</p>
                        </div>
                    </div>

                    <form onSubmit={handleSymptomsSubmit} className="space-y-6">
                        {/* Symptom Notes */}
                        <div>
                            <label className="input-label">What symptoms are you experiencing?</label>
                            <textarea
                                value={symptoms.symptomNotes}
                                onChange={(e) => setSymptoms(prev => ({ ...prev, symptomNotes: e.target.value }))}
                                className="input-field min-h-[150px] resize-none"
                                placeholder="Describe your symptoms in detail... (e.g., Headache, fatigue, mild fever started this morning...)"
                                required
                            />
                        </div>

                        {/* Intensity Slider */}
                        <div>
                            <label className="input-label flex items-center gap-2">
                                <Gauge size={16} className="text-indigo-400" />
                                Symptom Intensity
                            </label>
                            <div className="mt-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-slate-400">Mild</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getIntensityColor(symptoms.symptomIntensity)} text-white`}>
                                        {symptoms.symptomIntensity} - {getIntensityLabel(symptoms.symptomIntensity)}
                                    </span>
                                    <span className="text-sm text-slate-400">Severe</span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    value={symptoms.symptomIntensity}
                                    onChange={(e) => setSymptoms(prev => ({ ...prev, symptomIntensity: parseInt(e.target.value) }))}
                                    className="w-full h-3 rounded-full appearance-none cursor-pointer"
                                    style={{
                                        background: `linear-gradient(to right, 
                      #10b981 0%, 
                      #10b981 30%, 
                      #eab308 50%, 
                      #ef4444 100%)`,
                                    }}
                                />
                                <div className="flex justify-between mt-2">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                        <span
                                            key={num}
                                            className={`text-xs ${symptoms.symptomIntensity === num ? 'text-white font-bold' : 'text-slate-600'}`}
                                        >
                                            {num}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !symptoms.symptomNotes.trim()}
                            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <Loader className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <Save size={20} />
                                    Save Symptoms
                                </>
                            )}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default HealthLog;
