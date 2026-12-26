/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#eef2ff',
          100: '#e0e7ff',
          500: '#3b4cca',
          600: '#2d3ba8',
          700: '#1e2980',
          800: '#141c5e',
          900: '#0b113b',
          950: '#060924',
        },
      },
    },
  },
  plugins: [],
};
