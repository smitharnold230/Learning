import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, Eye, EyeOff, UserPlus, AlertCircle, User, Check, X, Sun, Moon } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { register } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const passwordRequirements = {
        minLength: formData.password.length >= 6,
        hasNumber: /\d/.test(formData.password),
        hasSpecial: /[!@#$%^&*]/.test(formData.password)
    };

    const passwordsMatch = formData.password === formData.confirmPassword && formData.confirmPassword.length > 0;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (!passwordRequirements.minLength) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        const result = await register(formData.fullName, formData.email, formData.password);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    const RequirementItem = ({ met, text }) => (
        <div className="flex items-center gap-2">
            {met ? (
                <Check size={14} style={{ color: 'var(--success)' }} />
            ) : (
                <X size={14} style={{ color: 'var(--text-muted)' }} />
            )}
            <span style={{
                fontSize: 12,
                color: met ? 'var(--success)' : 'var(--text-muted)'
            }}>
                {text}
            </span>
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-32 pb-8">
            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                className="theme-toggle"
                style={{
                    position: 'fixed',
                    top: 20,
                    right: 20,
                    zIndex: 50,
                }}
            >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    style={{
                        position: 'absolute',
                        top: -160,
                        left: -160,
                        width: 320,
                        height: 320,
                        borderRadius: '50%',
                        background: 'rgba(16, 185, 129, 0.2)',
                        filter: 'blur(80px)',
                    }}
                />
                <div
                    style={{
                        position: 'absolute',
                        bottom: -160,
                        right: -160,
                        width: 320,
                        height: 320,
                        borderRadius: '50%',
                        background: 'rgba(34, 197, 94, 0.2)',
                        filter: 'blur(80px)',
                    }}
                />
            </div>

            <div className="w-full max-w-md relative">
                {/* Logo */}
                <div className="text-center mb-8 animate-fade-in">
                    <div className="inline-flex items-center justify-center mb-6">
                        <img src="/src/assets/logo.png" alt="Logo" className="w-20 h-20 object-contain drop-shadow-2xl" />
                    </div>
                    <h1 className="text-3xl font-bold gradient-text mb-2">Join Today</h1>
                    <p className="text-slate-400">Start your journey to better health</p>
                </div>

                {/* Register Form */}
                <div className="glass-card p-8 animate-fade-in delay-100">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="flex items-center gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                                <AlertCircle size={20} />
                                <span className="text-sm">{error}</span>
                            </div>
                        )}

                        <div>
                            <label className="input-label">Full Name</label>
                            <div className="relative">
                                <User
                                    className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                                    size={18}
                                    style={{ color: 'var(--text-muted)' }}
                                />
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="input-field pl-12"
                                    placeholder="John Doe"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Email Address</label>
                            <div className="relative">
                                <Mail
                                    className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                                    size={18}
                                    style={{ color: 'var(--text-muted)' }}
                                />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input-field pl-12"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="input-label">Password</label>
                            <div className="relative">
                                <Lock
                                    className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                                    size={18}
                                    style={{ color: 'var(--text-muted)' }}
                                />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="input-field pl-12 pr-12"
                                    placeholder="Create a password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 hover:opacity-70 transition-opacity"
                                    style={{
                                        color: 'var(--text-muted)',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '4px',
                                    }}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {formData.password && (
                                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    <RequirementItem met={passwordRequirements.minLength} text="At least 6 characters" />
                                    <RequirementItem met={passwordRequirements.hasNumber} text="Contains a number" />
                                    <RequirementItem met={passwordRequirements.hasSpecial} text="Contains a special character" />
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="input-label">Confirm Password</label>
                            <div className="relative">
                                <Lock
                                    className="absolute left-4 top-1/2 -translate-y-1/2"
                                    size={20}
                                    style={{ color: 'var(--text-muted)' }}
                                />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className="input-field pl-12"
                                    placeholder="Confirm your password"
                                    required
                                    style={{
                                        borderColor: formData.confirmPassword
                                            ? (passwordsMatch ? 'var(--success)' : 'var(--danger)')
                                            : undefined
                                    }}
                                />
                                {formData.confirmPassword && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                        {passwordsMatch ? (
                                            <Check size={20} style={{ color: 'var(--success)' }} />
                                        ) : (
                                            <X size={20} style={{ color: 'var(--danger)' }} />
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <UserPlus size={20} />
                                    Create Account
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                style={{
                                    color: 'var(--primary)',
                                    fontWeight: 500,
                                }}
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
