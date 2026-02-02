import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const TubelightNavbar = ({ items, className = '' }) => {
    const location = useLocation();
    const { isDark } = useTheme();
    const [activeTab, setActiveTab] = useState(items[0].name);
    const [left, setLeft] = useState(0);
    const [width, setWidth] = useState(0);
    const [opacity, setOpacity] = useState(0);
    const refs = useRef([]);

    useEffect(() => {
        // Find the active item based on current path
        const activeItem = items.find(item => location.pathname === item.url) ||
            items.find(item => location.pathname.startsWith(item.url) && item.url !== '/');

        if (activeItem) {
            setActiveTab(activeItem.name);
            const index = items.indexOf(activeItem);
            const element = refs.current[index];

            if (element) {
                setLeft(element.offsetLeft);
                setWidth(element.offsetWidth);
                setOpacity(1);
            }
        }
    }, [location.pathname, items]);

    return (
        <div className={`
            relative flex items-center gap-1 p-1 rounded-full border border-emerald-500/20
            ${isDark ? 'bg-slate-950/80' : 'bg-white/80'} 
            backdrop-blur-xl shadow-lg
            ${className}
        `}>
            {/* The Moving Light/Dot */}
            <div
                className="absolute bottom-0 h-1 bg-emerald-500 rounded-full transition-all duration-300 ease-out"
                style={{
                    left: left,
                    width: width,
                    opacity: opacity,
                    // Add a glow effect
                    boxShadow: '0 -2px 10px rgba(16, 185, 129, 0.5), 0 0 20px rgba(16, 185, 129, 0.3)'
                }}
            />
            {/* The Moving Light Glow (Top) */}
            <div
                className="absolute top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent transition-all duration-300 ease-out"
                style={{
                    left: left,
                    width: width,
                    opacity: opacity,
                }}
            />

            {items.map((item, index) => {
                const isActive = activeTab === item.name;
                const Icon = item.icon;

                return (
                    <Link
                        key={item.name}
                        to={item.url}
                        ref={el => refs.current[index] = el}
                        onClick={() => setActiveTab(item.name)}
                        className={`
                            relative z-10 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300
                            ${isActive
                                ? (isDark ? 'text-emerald-400' : 'text-emerald-600')
                                : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')
                            }
                        `}
                    >
                        {Icon && <Icon size={18} />}
                        <span>{item.name}</span>
                    </Link>
                );
            })}
        </div>
    );
};

export default TubelightNavbar;
