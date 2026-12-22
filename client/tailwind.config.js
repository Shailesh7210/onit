/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        onit: {
          black: '#09090B',
          cyan: '#0891B2',
          teal: '#0D9488',
          'cyan-light': '#ECFEFF',
        },
      },
    },
  },
  plugins: [],
};
