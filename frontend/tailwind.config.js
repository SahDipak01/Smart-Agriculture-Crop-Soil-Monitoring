/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        soil: {
          50: '#faf8f5',
          100: '#f5efe6',
          200: '#eadccb',
          300: '#dcc4aa',
          400: '#cba586',
          500: '#bc8a66',
          600: '#aa7352',
          700: '#8c5c42',
          800: '#734b38',
          900: '#603f31',
        }
      }
    },
  },
  plugins: [],
}
