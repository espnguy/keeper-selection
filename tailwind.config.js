/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        field: {
          green: '#2E7D32',
          'green-dark': '#1B5E20',
          gold: '#D4AF37',
        },
      },
      maxWidth: {
        phone: '480px',
      },
    },
  },
  plugins: [],
};
