import { useTheme } from '../../context/ThemeContext';

const GlassCard = ({ children, className = '', hoverEffect = true, ...props }) => {
    const { isDark } = useTheme();

    return (
        <div
            className={`
                relative overflow-hidden rounded-2xl
                border border-opacity-20 transition-all duration-300
                ${isDark
                    ? 'bg-slate-900/60 border-emerald-500/20 shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
                    : 'bg-white/80 border-emerald-600/10 shadow-[0_4px_20px_rgba(0,0,0,0.05)]'
                }
                backdrop-blur-xl
                ${hoverEffect ? 'hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(16,185,129,0.15)] hover:border-emerald-500/40' : ''}
                ${className}
            `}
            {...props}
        >
            {/* Glossy overlay effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
};

export default GlassCard;
