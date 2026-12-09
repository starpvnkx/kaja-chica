/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#0D0303',
        surface: '#171112',
        white: '#EFF8FF',
        rose: '#FF0055',
        volt: '#BBEF1F',
        amber: '#F59E0B',
        flame: '#FF4D1A',
      },
    },
  },
  plugins: [],
};
