/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{html,ts}",
    ],
    theme: {
        extend: {
            colors: {
                navy: '#0a192f',
                slate: '#8892b0',
                lightnavy: '#112240',
                lightestnavy: '#233554',
                white: '#e6f1ff',
                teal: '#64ffda',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['SF Mono', 'Fira Code', 'monospace'],
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'gradient': 'gradient 8s ease infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                gradient: {
                    '0%': { 'background-position': '0% 50%' },
                    '50%': { 'background-position': '100% 50%' },
                    '100%': { 'background-position': '0% 50%' },
                }
            }
        },
    },
    plugins: [],
}
