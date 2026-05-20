/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#b3c7ff',
          400: '#85a4ff',
          500: '#5c7cfa', // sleek primary indigo
          600: '#4258f5',
          700: '#2f3eeb',
          800: '#2732c2',
          900: '#242ca1',
        },
        slate: {
          950: '#0b0f19', // very sleek dark mode background
        }
      },
    },
  },
  plugins: [],
}
