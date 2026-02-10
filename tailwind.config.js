export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            fontFamily: {
                display: ['"Fraunces"', 'Georgia', 'serif'],
                sans: ['"Work Sans"', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                glow: '0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent), 0 12px 30px -12px color-mix(in srgb, var(--accent) 45%, transparent)',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-6px)' },
                },
                fadeUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0px)' },
                },
                ringPulse: {
                    '0%': { strokeDashoffset: '0' },
                    '100%': { strokeDashoffset: 'var(--ring-offset)' },
                },
            },
            animation: {
                float: 'float 6s ease-in-out infinite',
                fadeUp: 'fadeUp 0.6s ease-out both',
                ringPulse: 'ringPulse 1s linear infinite',
            },
        },
    },
    plugins: [],
};
