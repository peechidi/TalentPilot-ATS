/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17202a',
        brand: '#0f766e',
        coral: '#ef6f61',
        amber: '#f59e0b',
        mist: '#f5f7f8',
      },
      boxShadow: {
        soft: '0 18px 50px rgba(23, 32, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
