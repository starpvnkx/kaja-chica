/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#16181D',
        navy: '#20242E',
        royal: '#4C6FFF',
        lime: '#D5F97A',
        amber: '#F5A623',
        emerald: '#34D399',
        white: '#F7F8FC',
        coral: '#FF6B6B',
      },
    },
  },
  plugins: [],
};
