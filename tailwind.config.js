/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#080A0F',
        navy: '#131720',
        royal: '#4886FF',
        lime: '#FFD231',
        amber: '#FF881A',
        emerald: '#22D38A',
        white: '#F7F8FC',
        coral: '#FF2E4C',
      },
    },
  },
  plugins: [],
};
