const GradientText = ({ children, className = '', size = 'text-4xl' }) => {
    return (
        <h1
            className={`
                font-bold bg-clip-text text-transparent 
                bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-400
                animate-gradient-x
                ${size}
                ${className}
            `}
            style={{
                textShadow: '0 0 30px rgba(16, 185, 129, 0.1)'
            }}
        >
            {children}
        </h1>
    );
};

export default GradientText;
