/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          900: '#131a2e',
          800: '#1c2742',
          700: '#2a3856',
          500: '#5a6a8c',
          400: '#7c8aa8',
        },
        brand: {
          50: '#eef6ff',
          100: '#dcebff',
          200: '#bcdcff',
          300: '#8ec5ff',
          400: '#59a4ff',
          500: '#3382f5',
          600: '#1f66db',
          700: '#1b52ae',
        },
        lav: {
          100: '#f1effd',
          200: '#e2ddf9',
          300: '#c8bef0',
          400: '#a894e4',
          500: '#8a6fd6',
        },
        mint: {
          100: '#e2f7ee',
          500: '#17a56b',
          600: '#0e8a58',
        },
        amber2: {
          100: '#fdf0dd',
          500: '#d97e12',
        },
        rose2: {
          100: '#fde7ea',
          500: '#d43953',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(19,26,46,.05), 0 8px 24px -12px rgba(19,26,46,.18)',
        pop: '0 24px 60px -16px rgba(19,26,46,.35)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(.96) translateY(12px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp .35s ease both',
        popIn: 'popIn .3s cubic-bezier(.2,.9,.3,1.2) both',
      },
    },
  },
  plugins: [],
};
