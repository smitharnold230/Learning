import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import {
    LayoutDashboard,
    Pill,
    Heart,
    TrendingUp,
    Stethoscope,
    Calendar,
    LogOut,
    Menu,
    X,
    Sun,
    Moon
} from 'lucide-react';

const Navbar = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    // Tubelight State
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [left, setLeft] = useState(0);
    const [width, setWidth] = useState(0);
    const [opacity, setOpacity] = useState(0);
    // Use a map for refs to handle dynamic refs safely
    const [refs, setRefs] = useState({});

    const navLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/medications', label: 'Medications', icon: Pill },
        { path: '/health-log', label: 'Health Log', icon: Heart },
        { path: '/health-trends', label: 'Trends', icon: TrendingUp },
        { path: '/appointments', label: 'Appointments', icon: Calendar },
        { path: '/doctors', label: 'Doctors', icon: Stethoscope },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    // Update active tab based on location
    useEffect(() => {
        const activeLink = navLinks.find(link => location.pathname === link.path) ||
            navLinks.find(link => location.pathname.startsWith(link.path) && link.path !== '/');

        if (activeLink) {
            setActiveTab(activeLink.label);
            const element = refs[activeLink.label];

            if (element) {
                setLeft(element.offsetLeft);
                setWidth(element.offsetWidth);
                setOpacity(1);
            }
        }
    }, [location.pathname, refs]);
    // Note: refs in dependency allows update when refs are populated

    // Callback ref to store element references
    const setRef = (name, el) => {
        if (el && refs[name] !== el) {
            setRefs(prev => ({ ...prev, [name]: el }));
        }
    };

    return (
        <nav className="fixed top-4 md:top-6 left-0 right-0 z-50 flex justify-center px-4">
            <div className={`
                flex items-center gap-2 p-2 rounded-2xl border transition-all duration-300
                ${isDark
                    ? 'bg-slate-900/80 border-slate-700/50 shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
                    : 'bg-white/90 border-slate-200 shadow-[0_8px_32px_rgba(0,0,0,0.1)]'
                }
                backdrop-blur-xl
            `}>
                {/* Logo */}
                <Link to="/dashboard" className="flex items-center gap-2 px-2 hover:scale-105 transition-transform">
                    <img src="/src/assets/logo.png" alt="Logo" className="w-10 h-10 object-contain drop-shadow-md" />
                </Link>

                <div className="w-[1px] h-6 bg-slate-500/20 mx-1" />

                {/* Tubelight Navigation (Desktop) */}
                <div className="hidden md:flex items-center relative">
                    {/* The Moving Light/Dot Background Layer */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div
                            className="absolute bottom-0 h-1 bg-emerald-500 rounded-full transition-all duration-300 ease-out"
                            style={{
                                left: left,
                                width: width,
                                opacity: opacity,
                                boxShadow: '0 -2px 10px rgba(16, 185, 129, 0.5), 0 0 20px rgba(16, 185, 129, 0.3)'
                            }}
                        />
                        <div
                            className="absolute top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent transition-all duration-300 ease-out"
                            style={{
                                left: left,
                                width: width,
                                opacity: opacity,
                            }}
                        />
                    </div>

                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const isLinkActive = activeTab === link.label;

                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                ref={(el) => setRef(link.label, el)}
                                onClick={() => setActiveTab(link.label)}
                                className={`
                                    relative z-10 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300
                                    ${isLinkActive
                                        ? (isDark ? 'text-emerald-400' : 'text-emerald-600')
                                        : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')
                                    }
                                `}
                            >
                                <Icon size={18} />
                                <span>{link.label}</span>
                            </Link>
                        );
                    })}
                </div>

                {/* Mobile Menu Toggle */}
                <div className="md:hidden">
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className={`p-2 rounded-xl transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
                    >
                        {mobileMenuOpen ? <X size={20} className={isDark ? 'text-white' : 'text-slate-700'} /> : <Menu size={20} className={isDark ? 'text-white' : 'text-slate-700'} />}
                    </button>
                </div>

                <div className="w-[1px] h-6 bg-slate-500/20 mx-1" />

                {/* Right Actions */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={toggleTheme}
                        className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-black/5 text-slate-500 hover:text-black'}`}
                    >
                        {isDark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>

                    <Link to="/profile" className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-emerald-500/10 transition-colors">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs shadow-lg"
                            style={{
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            }}>
                            {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                    </Link>

                    <button
                        onClick={handleLogout}
                        className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-red-500/10 text-slate-400 hover:text-red-400' : 'hover:bg-red-500/10 text-slate-500 hover:text-red-500'}`}
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {mobileMenuOpen && (
                <div className={`
                    absolute top-full mt-4 w-[90%] max-w-sm p-4 rounded-2xl border transition-all animate-fade-in
                    ${isDark
                        ? 'bg-slate-900/95 border-slate-700 shadow-2xl shadow-black/50'
                        : 'bg-white/95 border-slate-200 shadow-xl'
                    }
                    backdrop-blur-xl
                `}>
                    <div className="flex flex-col gap-2">
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`
                                        flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                                        ${isActive(link.path)
                                            ? 'bg-emerald-500/10 text-emerald-500 font-medium'
                                            : isDark ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-black/5 hover:text-black'
                                        }
                                    `}
                                >
                                    <Icon size={20} />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
