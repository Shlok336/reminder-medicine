/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter var', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'slide-out': 'slideOut 0.3s ease-in',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
        'icon-spin': 'iconSpin 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideOut: {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(100%)', opacity: '0' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(56,189,248,0.3), 0 4px 14px rgba(29,78,216,0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(56,189,248,0.55), 0 4px 20px rgba(29,78,216,0.5)' },
        },
        iconSpin: {
          '0%': { transform: 'rotate(-30deg) scale(0.8)', opacity: '0' },
          '100%': { transform: 'rotate(0deg) scale(1)', opacity: '1' },
        },
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(56,189,248,0.35), 0 4px 15px rgba(29,78,216,0.3)',
        'glow-blue-lg': '0 0 35px rgba(56,189,248,0.5), 0 6px 22px rgba(29,78,216,0.45)',
        'glow-amber': '0 0 15px rgba(251,191,36,0.4), 0 2px 10px rgba(245,158,11,0.3)',
      },
    },
  },
  plugins: [],
};
