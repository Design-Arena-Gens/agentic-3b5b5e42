import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3f5ff',
          100: '#e4e8ff',
          200: '#c7ceff',
          300: '#a2acff',
          400: '#7f8aff',
          500: '#5c68ff',
          600: '#4149db',
          700: '#3137aa',
          800: '#232679',
          900: '#161847'
        }
      }
    }
  },
  plugins: []
};

export default config;
