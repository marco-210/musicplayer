/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Helvetica Neue"',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        apple: {
          red: '#FA233B',
          pink: '#FB2B55',
          accent: '#FA2D55',
          darkBg: '#0D0D11',
          glassDark: 'rgba(22, 22, 28, 0.65)',
          glassLight: 'rgba(255, 255, 255, 0.08)',
          glassBorder: 'rgba(255, 255, 255, 0.12)',
          sidebar: 'rgba(18, 18, 24, 0.72)',
          card: 'rgba(32, 32, 42, 0.45)',
          hover: 'rgba(255, 255, 255, 0.06)',
          active: 'rgba(250, 45, 85, 0.15)',
        },
      },
      backdropBlur: {
        xs: '2px',
        glass: '30px',
        vibrant: '50px',
      },
      boxShadow: {
        'glass-pill': '0 8px 32px 0 rgba(0, 0, 0, 0.45), inset 0 1px 0 0 rgba(255, 255, 255, 0.18)',
        'glass-card': '0 12px 36px 0 rgba(0, 0, 0, 0.35), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)',
        'apple-glow': '0 0 25px rgba(250, 45, 85, 0.35)',
      },
      animation: {
        'pulse-subtle': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float-slow': 'float 8s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
}
