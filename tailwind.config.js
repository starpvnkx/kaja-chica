/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#07080B',
        surface: '#121318',
        sunglow: '#FFD231',
        beer: '#FF881A',
        mint: '#22D38A',
        white: '#F8F9FB',
        scarlet: '#FF2E4C',
      },
    },
  },
  plugins: [],
};
