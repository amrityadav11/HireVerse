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
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae2fd',
          300: '#7cc8fc',
          400: '#38a9f8',
          500: '#0e8ce2',
          600: '#0270be',
          700: '#03599a',
          800: '#074c7f',
          900: '#0c406a',
          950: '#082946',
        },
      },
    },
  },
  plugins: [],
}
