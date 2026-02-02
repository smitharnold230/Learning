import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authAPI } from '../services/api';
import {
    User,
    Mail,
    Lock,
    Bell,
    Shield,
    Camera,
    Save,
    Eye,
    EyeOff,
    Check,
    X,
    AlertCircle,
    Loader,
    Sun,
    Moon,
    Palette
} from 'lucide-react';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const { isDark, toggleTheme } = useTheme();

    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    // Profile form state
    const [profileData, setProfileData] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        dateOfBirth: user?.dateOfBirth || '',
        bloodType: user?.bloodType || '',
        emergencyContact: user?.emergencyContact || ''
    });

    // Password form state
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [showPasswords, setShowPasswords] = useState(false);

    // Notification settings
    const [notifications, setNotifications] = useState({
        medicineReminders: true,
        emailAlerts: false,
        soundEnabled: true
    });

    useEffect(() => {
        if (user) {
            setProfileData({
                fullName: user.fullName || '',
                email: user.email || '',
                phone: user.phone || '',
                dateOfBirth: user.dateOfBirth || '',
                bloodType: user.bloodType || '',
                emergencyContact: user.emergencyContact || ''
            });
        }
    }, [user]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const response = await authAPI.updateProfile(profileData);
            updateUser(response.data.user);
            setSuccess('Profile updated successfully!');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            await authAPI.changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            setSuccess('Password changed successfully!');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationUpdate = async () => {
        setLoading(true);
        try {
            await authAPI.updateNotifications(notifications);
            setSuccess('Notification settings updated!');
        } catch (err) {
            setError('Failed to update notifications');
        } finally {
            setLoading(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette }
    ];

    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-8">
            {/* Header */}
            <div className="mb-8 animate-fade-in">
                <h1 className="text-2xl md:text-3xl font-bold text-white">Profile Settings</h1>
                <p className="text-slate-400 mt-1">Manage your account and preferences</p>
            </div>

            {/* Success/Error Messages */}
            {success && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg animate-fade-in"
                    style={{
                        background: 'rgba(16, 185, 129, 0.15)',
                        border: '1px solid rgba(16, 185, 129, 0.3)'
                    }}>
                    <Check size={20} style={{ color: '#10b981' }} />
                    <span style={{ color: '#10b981' }}>{success}</span>
                </div>
            )}
            {error && (
                <div className="mb-6 flex items-center gap-3 p-4 rounded-lg animate-fade-in"
                    style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.3)'
                    }}>
                    <AlertCircle size={20} style={{ color: '#ef4444' }} />
                    <span style={{ color: '#ef4444' }}>{error}</span>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar with Avatar */}
                <div className="lg:col-span-1">
                    <div className="glass-card p-6 animate-fade-in">
                        {/* Avatar */}
                        <div className="text-center mb-6">
                            <div className="relative inline-block">
                                <div
                                    className="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-3xl font-bold"
                                    style={{
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: 'white',
                                        boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)'
                                    }}
                                >
                                    {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <button
                                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full flex items-center justify-center"
                                    style={{
                                        background: 'var(--bg-elevated)',
                                        border: '2px solid var(--primary)',
                                        color: 'var(--primary)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Camera size={14} />
                                </button>
                            </div>
                            <h3 className="mt-4 font-semibold text-white">{user?.fullName}</h3>
                            <p className="text-sm text-slate-400">{user?.email}</p>
                        </div>

                        {/* Tab Navigation */}
                        <nav className="space-y-2">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all"
                                    style={{
                                        background: activeTab === tab.id ? 'var(--bg-hover)' : 'transparent',
                                        color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontWeight: activeTab === tab.id ? 600 : 400
                                    }}
                                >
                                    <tab.icon size={18} />
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Main Content */}
                <div className="lg:col-span-3">
                    <div className="glass-card p-6 animate-fade-in delay-100">
                        {/* Profile Tab */}
                        {activeTab === 'profile' && (
                            <form onSubmit={handleProfileUpdate}>
                                <h2 className="text-xl font-semibold text-white mb-6">Personal Information</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="input-label">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                                            <input
                                                type="text"
                                                value={profileData.fullName}
                                                onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                                                className="input-field pl-12"
                                                placeholder="Your full name"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="input-label">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                                            <input
                                                type="email"
                                                value={profileData.email}
                                                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                                className="input-field pl-12"
                                                placeholder="you@example.com"
                                                disabled
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="input-label">Phone Number</label>
                                        <input
                                            type="tel"
                                            value={profileData.phone}
                                            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                            className="input-field"
                                            placeholder="+1 (555) 000-0000"
                                        />
                                    </div>

                                    <div>
                                        <label className="input-label">Date of Birth</label>
                                        <input
                                            type="date"
                                            value={profileData.dateOfBirth}
                                            onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                                            className="input-field"
                                        />
                                    </div>

                                    <div>
                                        <label className="input-label">Blood Type</label>
                                        <select
                                            value={profileData.bloodType}
                                            onChange={(e) => setProfileData({ ...profileData, bloodType: e.target.value })}
                                            className="input-field"
                                        >
                                            <option value="">Select blood type</option>
                                            {bloodTypes.map((type) => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="input-label">Emergency Contact</label>
                                        <input
                                            type="text"
                                            value={profileData.emergencyContact}
                                            onChange={(e) => setProfileData({ ...profileData, emergencyContact: e.target.value })}
                                            className="input-field"
                                            placeholder="Name - Phone number"
                                        />
                                    </div>
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary flex items-center gap-2"
                                    >
                                        {loading ? <Loader size={18} className="animate-spin" /> : <Save size={18} />}
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Security Tab */}
                        {activeTab === 'security' && (
                            <form onSubmit={handlePasswordChange}>
                                <h2 className="text-xl font-semibold text-white mb-6">Change Password</h2>

                                <div className="space-y-6 max-w-md">
                                    <div>
                                        <label className="input-label">Current Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                                            <input
                                                type={showPasswords ? 'text' : 'password'}
                                                value={passwordData.currentPassword}
                                                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                                className="input-field pl-12 pr-12"
                                                placeholder="Enter current password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPasswords(!showPasswords)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2"
                                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                                            >
                                                {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="input-label">New Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                                            <input
                                                type={showPasswords ? 'text' : 'password'}
                                                value={passwordData.newPassword}
                                                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                                className="input-field pl-12"
                                                placeholder="Enter new password"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="input-label">Confirm New Password</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                                            <input
                                                type={showPasswords ? 'text' : 'password'}
                                                value={passwordData.confirmPassword}
                                                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                                className="input-field pl-12"
                                                placeholder="Confirm new password"
                                                required
                                            />
                                            {passwordData.confirmPassword && (
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                                    {passwordData.newPassword === passwordData.confirmPassword ? (
                                                        <Check size={18} style={{ color: 'var(--success)' }} />
                                                    ) : (
                                                        <X size={18} style={{ color: 'var(--danger)' }} />
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary flex items-center gap-2"
                                    >
                                        {loading ? <Loader size={18} className="animate-spin" /> : <Shield size={18} />}
                                        Update Password
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Notifications Tab */}
                        {activeTab === 'notifications' && (
                            <div>
                                <h2 className="text-xl font-semibold text-white mb-6">Notification Preferences</h2>

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
                                        <div>
                                            <h3 className="font-medium text-white">Medicine Reminders</h3>
                                            <p className="text-sm text-slate-400">Get notified when it's time to take your medicine</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={notifications.medicineReminders}
                                                onChange={(e) => setNotifications({ ...notifications, medicineReminders: e.target.checked })}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"
                                                style={{
                                                    background: notifications.medicineReminders ? 'var(--primary)' : 'var(--border-color)'
                                                }}
                                            ></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
                                        <div>
                                            <h3 className="font-medium text-white">Notification Sound</h3>
                                            <p className="text-sm text-slate-400">Play a sound with medicine reminders</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={notifications.soundEnabled}
                                                onChange={(e) => setNotifications({ ...notifications, soundEnabled: e.target.checked })}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"
                                                style={{
                                                    background: notifications.soundEnabled ? 'var(--primary)' : 'var(--border-color)'
                                                }}
                                            ></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
                                        <div>
                                            <h3 className="font-medium text-white">Email Alerts</h3>
                                            <p className="text-sm text-slate-400">Receive daily health summary via email</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={notifications.emailAlerts}
                                                onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"
                                                style={{
                                                    background: notifications.emailAlerts ? 'var(--primary)' : 'var(--border-color)'
                                                }}
                                            ></div>
                                        </label>
                                    </div>
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <button
                                        onClick={handleNotificationUpdate}
                                        disabled={loading}
                                        className="btn-primary flex items-center gap-2"
                                    >
                                        {loading ? <Loader size={18} className="animate-spin" /> : <Bell size={18} />}
                                        Save Preferences
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Appearance Tab */}
                        {activeTab === 'appearance' && (
                            <div>
                                <h2 className="text-xl font-semibold text-white mb-6">Appearance Settings</h2>

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-hover)' }}>
                                        <div className="flex items-center gap-4">
                                            {isDark ? <Moon size={24} style={{ color: 'var(--primary)' }} /> : <Sun size={24} style={{ color: 'var(--primary)' }} />}
                                            <div>
                                                <h3 className="font-medium text-white">Theme</h3>
                                                <p className="text-sm text-slate-400">
                                                    Currently using {isDark ? 'Dark' : 'Light'} mode
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={toggleTheme}
                                            className="btn-secondary flex items-center gap-2"
                                        >
                                            {isDark ? <Sun size={18} /> : <Moon size={18} />}
                                            Switch to {isDark ? 'Light' : 'Dark'}
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mt-6">
                                        <button
                                            onClick={() => { if (!isDark) toggleTheme(); }}
                                            className="p-6 rounded-xl transition-all"
                                            style={{
                                                background: isDark ? 'var(--primary)' : 'var(--bg-hover)',
                                                border: isDark ? '2px solid var(--primary)' : '2px solid var(--border-color)',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <Moon size={32} style={{ margin: '0 auto 12px', color: isDark ? 'white' : 'var(--text-secondary)' }} />
                                            <div style={{ color: isDark ? 'white' : 'var(--text-primary)', fontWeight: 600 }}>Dark Mode</div>
                                            <div style={{ color: isDark ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)', fontSize: 13 }}>Easy on the eyes</div>
                                        </button>

                                        <button
                                            onClick={() => { if (isDark) toggleTheme(); }}
                                            className="p-6 rounded-xl transition-all"
                                            style={{
                                                background: !isDark ? 'var(--primary)' : 'var(--bg-hover)',
                                                border: !isDark ? '2px solid var(--primary)' : '2px solid var(--border-color)',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <Sun size={32} style={{ margin: '0 auto 12px', color: !isDark ? 'white' : 'var(--text-secondary)' }} />
                                            <div style={{ color: !isDark ? 'white' : 'var(--text-primary)', fontWeight: 600 }}>Light Mode</div>
                                            <div style={{ color: !isDark ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)', fontSize: 13 }}>Clean and bright</div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
