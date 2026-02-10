declare const _default: {
    content: string[];
    theme: {
        extend: {
            fontFamily: {
                display: [string, string, string];
                sans: [string, string, string];
            };
            boxShadow: {
                glow: string;
            };
            keyframes: {
                float: {
                    '0%, 100%': {
                        transform: string;
                    };
                    '50%': {
                        transform: string;
                    };
                };
                fadeUp: {
                    '0%': {
                        opacity: string;
                        transform: string;
                    };
                    '100%': {
                        opacity: string;
                        transform: string;
                    };
                };
                ringPulse: {
                    '0%': {
                        strokeDashoffset: string;
                    };
                    '100%': {
                        strokeDashoffset: string;
                    };
                };
            };
            animation: {
                float: string;
                fadeUp: string;
                ringPulse: string;
            };
        };
    };
    plugins: any[];
};
export default _default;
