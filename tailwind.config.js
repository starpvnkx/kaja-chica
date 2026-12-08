/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#0B1020',
        navy: '#16224A',
        royal: '#2F4BFF',
        lime: '#C8F55A',
        white: '#F7F8FC',
        coral: '#FF6B6B',
      },
    },
  },
  plugins: [],
};
