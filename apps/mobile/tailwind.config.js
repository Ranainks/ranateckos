/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#1a1a2e', 500: '#4f46e5', 600: '#4338ca' },
        accent: { DEFAULT: '#f59e0b', 500: '#f59e0b' },
      },
    },
  },
  plugins: [],
}
