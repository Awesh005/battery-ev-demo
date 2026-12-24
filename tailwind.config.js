/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B1B3A',
          50: '#EEF2F9',
          100: '#D6E0F0',
          200: '#ADC1E1',
          300: '#7B98CA',
          400: '#496CB0',
          500: '#274A8B',
          600: '#1B366B',
          700: '#132750',
          800: '#0E2044',
          900: '#0B1B3A',
          950: '#060F22',
        },
        volt: {
          DEFAULT: '#22C55E',
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#86EFAC',
          400: '#4ADE80',
          500: '#22C55E',
          600: '#16A34A',
          700: '#15803D',
          800: '#166534',
          900: '#14532D',
        },
        pulse: {
          DEFAULT: '#06B6D4',
          50: '#ECFEFF',
          100: '#CFFAFE',
          200: '#A5F3FC',
          300: '#67E8F9',
          400: '#22D3EE',
          500: '#06B6D4',
          600: '#0891B2',
          700: '#0E7490',
        },
        surface: '#F7F9FC',
        ink: '#0F172A',
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 16px -4px rgba(11, 27, 58, 0.08), 0 1px 4px -1px rgba(11, 27, 58, 0.04)',
        card: '0 8px 30px -10px rgba(11, 27, 58, 0.12)',
        elevated: '0 20px 50px -16px rgba(11, 27, 58, 0.2)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
